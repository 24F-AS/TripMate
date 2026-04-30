import { useEffect, useState } from 'react';
import { connectionAPI } from '../services/api';
import { useApp } from '../context/AppContext';

const truncateText = (value = '', maxLength = 120) => {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength).trim()}...`;
};

const NotificationsPage = () => {
  const { user, showToast } = useApp();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState('');

  useEffect(() => {
    const loadRequests = async () => {
      if (!user?.email) return;

      try {
        setLoading(true);
        const response = await connectionAPI.getPending(user.email);
        setRequests(response.data.data || []);
      } catch (error) {
        setRequests([]);
        showToast(error.response?.data?.message || 'Failed to load notifications');
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, [showToast, user?.email]);

  const handleAction = async (type, id) => {
    try {
      setProcessingId(id);

      if (type === 'accept') {
        await connectionAPI.accept(id);
        showToast('Connected!');
      } else {
        await connectionAPI.reject(id);
        showToast('Request declined');
      }

      setRequests((prev) => prev.filter((request) => request._id !== id));
    } catch (error) {
      showToast(error.response?.data?.message || 'Action failed');
    } finally {
      setProcessingId('');
    }
  };

  return (
    <section className="notifications-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Notifications</p>
          <h1>Pending connection requests</h1>
        </div>
        <span className="muted-text">{requests.length} pending</span>
      </div>

      {loading ? (
        <div className="empty-card">
          <p>Loading pending requests...</p>
        </div>
      ) : requests.length ? (
        <div className="notification-list">
          {requests.map((request) => (
            <article key={request._id} className="notification-card">
              <div className="notification-content">
                <h3>{request.sender?.name || 'Traveler'}</h3>
                <p className="muted-text">
                  {[request.sender?.age, request.sender?.location]
                    .filter(Boolean)
                    .join(' • ')}
                </p>
                <div className="user-card-meta">
                  <span className="pill">{request.sender?.travelStyle || 'budget'}</span>
                  <span className="pill">
                    ⭐ {Number(request.sender?.rating || 0).toFixed(1)}
                  </span>
                  {request.sender?.verified ? (
                    <span className="pill verified">Verified</span>
                  ) : null}
                </div>
                <p>{truncateText(request.sender?.bio || 'No bio added yet.')}</p>
              </div>

              <div className="notification-actions">
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => handleAction('accept', request._id)}
                  disabled={processingId === request._id}
                >
                  ✅ Accept
                </button>
                <button
                  type="button"
                  className="secondary-btn danger"
                  onClick={() => handleAction('reject', request._id)}
                  disabled={processingId === request._id}
                >
                  ❌ Decline
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-card">
          <p>No pending requests 🎉</p>
        </div>
      )}
    </section>
  );
};

export default NotificationsPage;
