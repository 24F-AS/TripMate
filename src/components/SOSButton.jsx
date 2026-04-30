import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { connectionAPI } from '../services/api';
import { useApp } from '../context/AppContext';

const socket = io('http://localhost:5000', {
  autoConnect: true,
});

const SOSButton = () => {
  const { user, showToast } = useApp();
  const [matches, setMatches] = useState([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const loadMatches = async () => {
      if (!user?.email) return;

      try {
        const response = await connectionAPI.getByEmail(user.email);
        setMatches(response.data.data || []);
      } catch (error) {
        setMatches([]);
      }
    };

    loadMatches();
  }, [user?.email]);

  useEffect(() => {
    if (!user?._id) return;

    const handleSOSAlert = (payload) => {
      if (String(payload.receiverId) === String(user._id)) {
        showToast(`${payload.senderName || 'Your matched friend'} sent an SOS with live location`);
      }
    };

    socket.on('sos_alert', handleSOSAlert);

    return () => {
      socket.off('sos_alert', handleSOSAlert);
    };
  }, [showToast, user?._id]);

  const handleSOS = () => {
    const matchedFriend = matches[0]?.user;

    if (!matchedFriend?._id || !user?._id) {
      showToast('SOS needs an accepted match first');
      return;
    }

    if (!navigator.geolocation) {
      showToast('Location is not supported on this device');
      return;
    }

    setSending(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const room = [String(user._id), String(matchedFriend._id)].sort().join('_');
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          updatedAt: new Date().toISOString(),
        };

        socket.emit('join_room', { room });
        socket.emit('sos_alert', {
          room,
          senderId: user._id,
          receiverId: matchedFriend._id,
          senderName: user.name,
          location,
        });
        socket.emit('location_update', {
          room,
          userId: user._id,
          user: {
            _id: user._id,
            name: user.name,
            avatar: user.avatar,
          },
          location,
        });

        showToast(`SOS sent to ${matchedFriend.name || 'your matched friend'}`);
        setSending(false);
      },
      () => {
        showToast('Allow location access to send SOS');
        setSending(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  if (!user) return null;

  return (
    <button
      type="button"
      className="sos-button"
      onClick={handleSOS}
      disabled={sending}
      aria-label="Send SOS alert to matched friend"
    >
      {sending ? '...' : 'SOS'}
    </button>
  );
};

export default SOSButton;
