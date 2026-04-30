import { useEffect, useState } from 'react';
import { connectionAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import UserCard from '../components/UserCard';
import Modal from '../components/Modal';

const getInitials = (name = '') => {
  const parts = String(name).trim().split(' ').filter(Boolean);
  if (!parts.length) return 'TM';
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join('');
};

const MatchesPage = ({ onOpenMap }) => {
  const { user, nav, showToast } = useApp();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState(null);

  useEffect(() => {
    const loadMatches = async () => {
      if (!user?.email) return;

      try {
        setLoading(true);
        const response = await connectionAPI.getByEmail(user.email);
        setMatches(response.data.data || []);
      } catch (error) {
        setMatches([]);
        showToast(error.response?.data?.message || 'Failed to load matches');
      } finally {
        setLoading(false);
      }
    };

    loadMatches();
  }, [showToast, user?.email]);

  const openProfile = (match) => {
    setSelectedMatch(match);
  };

  const handleMessage = () => {
    nav('chat');
    setSelectedMatch(null);
  };

  const handleOpenMap = (match) => {
    onOpenMap?.(match);
    nav('map');
    setSelectedMatch(null);
  };

  return (
    <section className="matches-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Matches</p>
          <h1>Your accepted travel connections</h1>
        </div>
        <span className="muted-text">{matches.length} connected travelers</span>
      </div>

      {loading ? (
        <div className="empty-card">
          <p>Loading your travel matches...</p>
        </div>
      ) : matches.length ? (
        <div className="results-grid">
          {matches.map((match) => (
            <UserCard
              key={match._id}
              user={match.user}
              onClick={() => openProfile(match)}
              action={
                <div className="match-card-actions">
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleOpenMap(match);
                    }}
                  >
                    Map
                  </button>
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={(event) => {
                      event.stopPropagation();
                      nav('chat');
                    }}
                  >
                    Message
                  </button>
                </div>
              }
            />
          ))}
        </div>
      ) : (
        <div className="empty-card">
          <p>No accepted matches yet. Explore travelers and start connecting.</p>
          <button type="button" className="primary-btn" onClick={() => nav('explore')}>
            Explore Travelers
          </button>
        </div>
      )}

      <Modal
        isOpen={!!selectedMatch}
        onClose={() => setSelectedMatch(null)}
        title="Traveler Profile"
      >
        {selectedMatch ? (
          <div className="profile-modal">
            <div className="profile-modal-head">
              {selectedMatch.user?.avatar ? (
                <img
                  src={selectedMatch.user.avatar}
                  alt={selectedMatch.user?.name || 'Traveler'}
                  className="avatar-circle"
                />
              ) : (
                <div className="avatar-placeholder">
                  {getInitials(selectedMatch.user?.name)}
                </div>
              )}

              <div>
                <h3>{selectedMatch.user?.name || 'Traveler'}</h3>
                <p>
                  {[selectedMatch.user?.age, selectedMatch.user?.location]
                    .filter(Boolean)
                    .join(' • ')}
                </p>
                <div className="user-card-meta">
                  <span className="pill">{selectedMatch.user?.travelStyle || 'budget'}</span>
                  <span className="pill">
                    ⭐ {Number(selectedMatch.user?.rating || 0).toFixed(1)}
                  </span>
                  {selectedMatch.user?.verified ? (
                    <span className="pill verified">Verified</span>
                  ) : null}
                </div>
              </div>
            </div>

            <p>{selectedMatch.user?.bio || 'No bio shared yet.'}</p>

            {!!selectedMatch.user?.interests?.length && (
              <div className="tag-row">
                {selectedMatch.user.interests.map((interest) => (
                  <span key={interest} className="tag-chip selected static">
                    {interest}
                  </span>
                ))}
              </div>
            )}

            <div className="modal-actions">
              <button type="button" className="secondary-btn" onClick={() => handleOpenMap(selectedMatch)}>
                Open Map
              </button>
              <button type="button" className="primary-btn" onClick={handleMessage}>
                Message
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
};

export default MatchesPage;
