import { useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { connectionAPI, messageAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

const socket = io('http://localhost:5000', {
  autoConnect: true,
});

const getInitials = (name = '') => {
  const parts = String(name).trim().split(' ').filter(Boolean);
  if (!parts.length) return 'TM';
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join('');
};

const formatMessageTime = (date) =>
  new Date(date).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

const ChatPage = () => {
  const { user, showToast, setUnreadCount } = useApp();
  const [connections, setConnections] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(socket.connected);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const handleConnect = () => setIsSocketConnected(true);
    const handleDisconnect = () => setIsSocketConnected(false);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, []);

  useEffect(() => {
    const loadConnections = async () => {
      if (!user?.email) return;

      try {
        const response = await connectionAPI.getByEmail(user.email);
        setConnections(response.data.data || []);
      } catch (error) {
        setConnections([]);
      }
    };

    loadConnections();
  }, [user?.email]);

  useEffect(() => {
    if (!selectedUser?._id || !user?._id) return;

    const room = [String(user._id), String(selectedUser._id)].sort().join('_');
    socket.emit('join_room', {
      userId1: user._id,
      userId2: selectedUser._id,
      room,
    });

    const loadConversation = async () => {
      try {
        const response = await messageAPI.getConversation(user._id, selectedUser._id);
        setMessages(response.data.data || []);
        await messageAPI.markRead(selectedUser._id, user._id);
        setUnreadCount(0);
      } catch (error) {
        setMessages([]);
      }
    };

    loadConversation();
  }, [selectedUser?._id, setUnreadCount, user?._id]);

  useEffect(() => {
    const handleReceiveMessage = (message) => {
      const senderId = String(message.sender?._id || message.sender);
      const receiverId = String(message.receiver?._id || message.receiver);
      const currentUserId = String(user?._id || '');
      const activeUserId = String(selectedUser?._id || '');

      const belongsToCurrentConversation =
        (senderId === currentUserId && receiverId === activeUserId) ||
        (senderId === activeUserId && receiverId === currentUserId);

      if (belongsToCurrentConversation) {
        setMessages((prev) => {
          if (prev.some((item) => item._id === message._id)) return prev;

          if (senderId === currentUserId) {
            const optimisticIndex = prev.findIndex((item) => {
              const itemReceiverId = String(item.receiver?._id || item.receiver || '');
              return item.optimistic && item.content === message.content && itemReceiverId === receiverId;
            });

            if (optimisticIndex !== -1) {
              const next = [...prev];
              next[optimisticIndex] = message;
              return next;
            }
          }

          return [...prev, message];
        });

        if (senderId === activeUserId) {
          messageAPI.markRead(activeUserId, currentUserId).catch(() => {});
          setUnreadCount(0);
        }
      }
    };

    socket.on('receive_message', handleReceiveMessage);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
    };
  }, [selectedUser?._id, setUnreadCount, user?._id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const activeConnections = useMemo(
    () => connections.map((item) => item.user).filter(Boolean),
    [connections]
  );

  const selectedUserMeta = [selectedUser?.location].filter(Boolean).join(' • ');

  const handleSelectUser = (connectionUser) => {
    setSelectedUser(connectionUser);
    setSelectedProfile(null);
  };

  const handleSend = async (event) => {
    event.preventDefault();

    const content = draft.trim();
    if (!content || !user?._id || !selectedUser?._id || isSending) return;

    const optimisticMessage = {
      _id: `temp-${Date.now()}`,
      sender: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
      receiver: {
        _id: selectedUser._id,
        name: selectedUser.name,
        email: selectedUser.email,
        avatar: selectedUser.avatar,
      },
      content,
      read: false,
      createdAt: new Date().toISOString(),
      optimistic: true,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setDraft('');
    setIsSending(true);

    try {
      const response = await messageAPI.send({
        sender: user._id,
        receiver: selectedUser._id,
        content,
      });

      const savedMessage = response.data.data;
      setMessages((prev) => {
        const withoutTemp = prev.filter((item) => item._id !== optimisticMessage._id);
        if (withoutTemp.some((item) => item._id === savedMessage._id)) return withoutTemp;
        return [...withoutTemp, savedMessage];
      });
    } catch (error) {
      setMessages((prev) => prev.filter((item) => item._id !== optimisticMessage._id));
      showToast(error.response?.data?.message || 'Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="chat-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Chat</p>
          <h1>Stay in sync with your travel circle</h1>
        </div>

        <div className="socket-status">
          <span className={`online-dot ${isSocketConnected ? 'connected' : ''}`} />
          <span>{isSocketConnected ? 'Online' : 'Offline'}</span>
        </div>
      </div>

      <div className="chat-layout">
        <aside className="chat-sidebar panel">
          <div className="panel-head">
            <h2>Conversations</h2>
            <span className="muted-text">{activeConnections.length} matches</span>
          </div>

          {activeConnections.length ? (
            <div className="conversation-list">
              {activeConnections.map((connectionUser) => (
                <button
                  key={connectionUser._id}
                  type="button"
                  className={`conversation-item ${
                    selectedUser?._id === connectionUser._id ? 'active' : ''
                  }`}
                  onClick={() => handleSelectUser(connectionUser)}
                >
                  {connectionUser.avatar ? (
                    <img
                      src={connectionUser.avatar}
                      alt={connectionUser.name || 'Traveler'}
                      className="avatar-circle small"
                    />
                  ) : (
                    <div className="avatar-placeholder small">
                      {getInitials(connectionUser.name)}
                    </div>
                  )}

                  <div className="conversation-meta">
                    <strong>{connectionUser.name || 'Traveler'}</strong>
                    <span>{connectionUser.location || 'Travel companion'}</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-card slim">
              <p>No accepted matches yet.</p>
            </div>
          )}
        </aside>

        <div className="chat-main panel">
          {selectedUser ? (
            <>
              <div className="chat-header">
                <button
                  type="button"
                  className="chat-user-summary"
                  onClick={() => setSelectedProfile(selectedUser)}
                >
                  {selectedUser.avatar ? (
                    <img
                      src={selectedUser.avatar}
                      alt={selectedUser.name || 'Traveler'}
                      className="avatar-circle small"
                    />
                  ) : (
                    <div className="avatar-placeholder small">
                      {getInitials(selectedUser.name)}
                    </div>
                  )}

                  <div className="chat-user-meta">
                    <strong>{selectedUser.name || 'Traveler'}</strong>
                    <span>{selectedUserMeta || 'Travel companion'}</span>
                  </div>
                </button>
              </div>

              <div className="messages-list">
                {messages.map((message) => {
                  const isMine =
                    String(message.sender?._id || message.sender) === String(user._id);

                  return (
                    <div
                      key={message._id}
                      className={`message-bubble ${isMine ? 'mine' : 'theirs'}`}
                    >
                      <p>{message.content}</p>
                      <span>{formatMessageTime(message.createdAt)}</span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <form className="chat-form" onSubmit={handleSend}>
                <input
                  type="text"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Type a message..."
                />
                <button type="submit" className="primary-btn">
                  {isSending ? 'Sending...' : 'Send'}
                </button>
              </form>
            </>
          ) : (
            <div className="empty-card chat-empty">
              <p>Select a traveler to open your conversation.</p>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={!!selectedProfile}
        onClose={() => setSelectedProfile(null)}
        title="Traveler Profile"
      >
        {selectedProfile ? (
          <div className="profile-modal">
            <div className="profile-modal-head">
              {selectedProfile.avatar ? (
                <img
                  src={selectedProfile.avatar}
                  alt={selectedProfile.name || 'Traveler'}
                  className="avatar-circle"
                />
              ) : (
                <div className="avatar-placeholder">
                  {getInitials(selectedProfile.name)}
                </div>
              )}

              <div>
                <h3>{selectedProfile.name || 'Traveler'}</h3>
                <p>
                  {[selectedProfile.age, selectedProfile.location].filter(Boolean).join(' • ')}
                </p>
                <div className="user-card-meta">
                  <span className="pill">{selectedProfile.travelStyle || 'budget'}</span>
                  <span className="pill">
                    ⭐ {Number(selectedProfile.rating || 0).toFixed(1)}
                  </span>
                  {selectedProfile.verified ? (
                    <span className="pill verified">Verified</span>
                  ) : null}
                </div>
              </div>
            </div>

            <p>{selectedProfile.bio || 'No bio shared yet.'}</p>

            {!!selectedProfile.interests?.length && (
              <div className="tag-row">
                {selectedProfile.interests.map((interest) => (
                  <span key={interest} className="tag-chip selected static">
                    {interest}
                  </span>
                ))}
              </div>
            )}

            <div className="modal-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={() => setSelectedProfile(null)}
              >
                Message
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
};

export default ChatPage;
