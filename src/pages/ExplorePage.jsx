import { useEffect, useMemo, useState } from 'react';
import { connectionAPI, exploreAPI, tripAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import UserCard from '../components/UserCard';
import Modal from '../components/Modal';

const INTEREST_OPTIONS = [
  '🏖 Beach',
  '🏔 Mountains',
  '🎭 Culture',
  '🍜 Food',
  '🎒 Backpacking',
  '🏛 History',
  '🌿 Nature',
  '🎵 Music',
  '🏄 Adventure',
  '📸 Photography',
  '🧘 Wellness',
  '🛍 Shopping',
];

const TRAVEL_STYLE_OPTIONS = [
  'budget',
  'mid-range',
  'luxury',
  'backpacker',
  'adventure',
  'cultural',
];

const initialFilters = {
  destination: '',
  startDate: '',
  endDate: '',
  minBudget: 0,
  maxBudget: 200000,
  travelStyles: [],
  interests: [],
  sortBy: 'best-match',
  view: 'card',
};

const getInitials = (name = '') => {
  const parts = String(name).trim().split(' ').filter(Boolean);
  if (!parts.length) return 'TM';
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join('');
};

const ExplorePage = () => {
  const { user, showToast, nav } = useApp();
  const [filters, setFilters] = useState(initialFilters);
  const [customInterest, setCustomInterest] = useState('');
  const [results, setResults] = useState([]);
  const [myTrips, setMyTrips] = useState([]);
  const [connectedUsers, setConnectedUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [showFilters, setShowFilters] = useState(true);
  const [connectingId, setConnectingId] = useState('');

  useEffect(() => {
    const loadBaseData = async () => {
      if (!user?.email) return;

      try {
        const [tripResponse, connectionResponse] = await Promise.all([
          tripAPI.getByEmail(user.email),
          connectionAPI.getByEmail(user.email),
        ]);

        setMyTrips(tripResponse.data.data || []);
        setConnectedUsers(
          (connectionResponse.data.data || []).map((item) => String(item.user?._id || ''))
        );
        setPendingUsers([]);
      } catch (error) {
        setMyTrips([]);
        setConnectedUsers([]);
        setPendingUsers([]);
      }
    };

    loadBaseData();
  }, [user?.email]);

  useEffect(() => {
    const loadExploreResults = async () => {
      if (!user?.email) return;

      try {
        setLoading(true);

        const params = {
          email: user.email,
          destination: filters.destination,
          startDate: filters.startDate,
          endDate: filters.endDate,
          minBudget: filters.minBudget,
          maxBudget: filters.maxBudget,
          travelStyle: filters.travelStyles.join(','),
          interests: filters.interests.join(','),
          sortBy: filters.sortBy,
        };

        if (myTrips[0]?._id) {
          params.tripId = myTrips[0]._id;
        }

        const response = await exploreAPI.explore(params);
        setResults(response.data.data || []);
      } catch (error) {
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    loadExploreResults();
  }, [filters, myTrips, user?.email]);

  const selectedTripForModal = useMemo(() => {
    if (!selectedProfile?.trip?._id) return null;
    return results.find((item) => item._id === selectedProfile.trip._id) || selectedProfile.trip;
  }, [results, selectedProfile]);

  const toggleStyle = (style) => {
    setFilters((prev) => ({
      ...prev,
      travelStyles: prev.travelStyles.includes(style)
        ? prev.travelStyles.filter((item) => item !== style)
        : [...prev.travelStyles, style],
    }));
  };

  const toggleInterest = (interest) => {
    setFilters((prev) => {
      const exists = prev.interests.includes(interest);
      const nextInterests = exists
        ? prev.interests.filter((item) => item !== interest)
        : prev.interests.length < 8
          ? [...prev.interests, interest]
          : prev.interests;

      return {
        ...prev,
        interests: nextInterests,
      };
    });
  };

  const addCustomInterest = () => {
    const value = customInterest.trim();
    if (!value) return;

    setFilters((prev) => {
      if (prev.interests.includes(value) || prev.interests.length >= 8) return prev;
      return {
        ...prev,
        interests: [...prev.interests, value],
      };
    });

    setCustomInterest('');
  };

  const handleCustomInterestKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addCustomInterest();
    }
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setCustomInterest('');
  };

  const openProfile = (item) => {
    setSelectedProfile({
      user: item.user,
      trip: item,
      matchScore: item.matchScore,
    });
  };

  const handleConnect = async (receiverId) => {
    if (!user?.email || !receiverId) return;

    try {
      setConnectingId(receiverId);
      await connectionAPI.send({
        senderEmail: user.email,
        receiverId,
      });
      setPendingUsers((prev) => [...new Set([...prev, receiverId])]);
      showToast('Connection request sent');
    } catch (error) {
      showToast(error.response?.data?.message || 'Unable to send request');
    } finally {
      setConnectingId('');
    }
  };

  const handleMessage = () => {
    nav('chat');
    setSelectedProfile(null);
  };

  const isConnectedToSelectedUser = connectedUsers.includes(
    String(selectedProfile?.user?._id || '')
  );
  const hasPendingRequestToSelectedUser = pendingUsers.includes(
    String(selectedProfile?.user?._id || '')
  );

  return (
    <section className="explore-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Explore</p>
          <h1>Find your next travel companion</h1>
        </div>

        <button
          type="button"
          className="secondary-btn"
          onClick={() => setShowFilters((prev) => !prev)}
        >
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      <div className="explore-layout">
        <aside className={`filter-panel ${showFilters ? 'open' : 'collapsed'}`}>
          <div className="panel-head">
            <h2>Filters</h2>
            <button type="button" className="text-btn" onClick={clearFilters}>
              Reset
            </button>
          </div>

          <label>
            <span>Destination</span>
            <input
              type="text"
              value={filters.destination}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, destination: event.target.value }))
              }
              placeholder="Goa, Bali, Tokyo..."
            />
          </label>

          <div className="form-row two-col filter-date-row">
            <label>
              <span>Start date</span>
              <input
                type="date"
                value={filters.startDate}
                onChange={(event) =>
                  setFilters((prev) => ({ ...prev, startDate: event.target.value }))
                }
              />
            </label>

            <label>
              <span>End date</span>
              <input
                type="date"
                value={filters.endDate}
                onChange={(event) =>
                  setFilters((prev) => ({ ...prev, endDate: event.target.value }))
                }
              />
            </label>
          </div>

          <label>
            <span>Budget range</span>
            <input
              type="range"
              min="0"
              max="200000"
              step="1000"
              value={filters.maxBudget}
              onChange={(event) =>
                setFilters((prev) => ({ ...prev, maxBudget: Number(event.target.value) }))
              }
            />
            <small>Up to ₹{Number(filters.maxBudget).toLocaleString()}</small>
          </label>

          <div className="form-section">
            <span className="field-label">Travel style</span>
            <div className="tag-picker">
              {TRAVEL_STYLE_OPTIONS.map((style) => (
                <button
                  key={style}
                  type="button"
                  className={`tag-chip ${filters.travelStyles.includes(style) ? 'selected' : ''}`}
                  onClick={() => toggleStyle(style)}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div className="form-section">
            <div className="field-head">
              <span className="field-label">Interests</span>
              <small>{filters.interests.length}/8 selected</small>
            </div>
            <div className="tag-picker">
              {INTEREST_OPTIONS.map((interest) => (
                <button
                  key={interest}
                  type="button"
                  className={`tag-chip ${filters.interests.includes(interest) ? 'selected' : ''}`}
                  onClick={() => toggleInterest(interest)}
                >
                  {interest}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={customInterest}
              onChange={(event) => setCustomInterest(event.target.value)}
              onKeyDown={handleCustomInterestKeyDown}
              placeholder="Add custom interest and press Enter"
            />

            {!!filters.interests.length && (
              <div className="tag-row">
                {filters.interests.map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    className="tag-chip selected"
                    onClick={() => toggleInterest(interest)}
                  >
                    {interest} ×
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        <div className="explore-results">
          <div className="results-toolbar">
            <div>
              <h2>Found {results.length} travel companions</h2>
              <p className="muted-text">
                Match scores work best when you have at least one trip created.
              </p>
            </div>

            <div className="toolbar-actions">
              <label>
                <span>Sort By</span>
                <select
                  value={filters.sortBy}
                  onChange={(event) =>
                    setFilters((prev) => ({ ...prev, sortBy: event.target.value }))
                  }
                >
                  <option value="best-match">Best Match</option>
                  <option value="nearest-date">Nearest Date</option>
                  <option value="lowest-budget">Lowest Budget</option>
                  <option value="highest-budget">Highest Budget</option>
                </select>
              </label>

              <div className="view-toggle">
                <button
                  type="button"
                  className={filters.view === 'card' ? 'active' : ''}
                  onClick={() => setFilters((prev) => ({ ...prev, view: 'card' }))}
                >
                  Card View
                </button>
                <button
                  type="button"
                  className={filters.view === 'list' ? 'active' : ''}
                  onClick={() => setFilters((prev) => ({ ...prev, view: 'list' }))}
                >
                  Compact List
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="empty-card">
              <p>Finding the best travelers for you...</p>
            </div>
          ) : results.length ? (
            <div className={`results-grid ${filters.view === 'list' ? 'list-view' : ''}`}>
              {results.map((item) => (
                <UserCard
                  key={item._id}
                  user={item.user}
                  trip={item}
                  canViewTrip={Boolean(item.tripPreviewAllowed)}
                  matchScore={item.matchScore}
                  compact={filters.view === 'list'}
                  onClick={() => openProfile(item)}
                  action={
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={(event) => {
                        event.stopPropagation();
                        openProfile(item);
                      }}
                    >
                      View Profile
                    </button>
                  }
                />
              ))}
            </div>
          ) : (
            <div className="empty-card">
              <p>No travel companions match your current filters.</p>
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
              {selectedProfile.user?.avatar ? (
                <img
                  src={selectedProfile.user.avatar}
                  alt={selectedProfile.user?.name || 'Traveler'}
                  className="avatar-circle"
                />
              ) : (
                <div className="avatar-placeholder">
                  {getInitials(selectedProfile.user?.name)}
                </div>
              )}

              <div>
                <h3>{selectedProfile.user?.name || 'Traveler'}</h3>
                <p>
                  {[selectedProfile.user?.age, selectedProfile.user?.location]
                    .filter(Boolean)
                    .join(' • ')}
                </p>
                <div className="user-card-meta">
                  <span className="pill">{selectedProfile.user?.travelStyle || 'budget'}</span>
                  <span className="pill">⭐ {Number(selectedProfile.user?.rating || 0).toFixed(1)}</span>
                  {selectedProfile.user?.verified ? <span className="pill verified">Verified</span> : null}
                </div>
              </div>
            </div>

            <p>{selectedProfile.user?.bio || 'No bio shared yet.'}</p>

            {!!selectedProfile.user?.interests?.length && (
              <div className="tag-row">
                {selectedProfile.user.interests.map((interest) => (
                  <span key={interest} className="tag-chip selected static">
                    {interest}
                  </span>
                ))}
              </div>
            )}

            {selectedTripForModal && isConnectedToSelectedUser ? (
              <div className="modal-trip-box">
                <h4>Upcoming Trip</h4>
                <p>
                  <strong>
                    {selectedTripForModal.destination?.city}, {selectedTripForModal.destination?.country}
                  </strong>
                </p>
                <p>
                  {new Date(selectedTripForModal.startDate).toLocaleDateString()} -{' '}
                  {new Date(selectedTripForModal.endDate).toLocaleDateString()}
                </p>
                <p>Budget: ₹{Number(selectedTripForModal.budget || 0).toLocaleString()}</p>
              </div>
            ) : selectedTripForModal ? (
              <div className="modal-trip-box locked">
                <h4>Upcoming Trip</h4>
                <p>Trip details appear after the connection is accepted.</p>
              </div>
            ) : null}

            <div className="modal-actions">
              {isConnectedToSelectedUser ? (
                <button type="button" className="primary-btn" onClick={handleMessage}>
                  Message
                </button>
              ) : hasPendingRequestToSelectedUser ? (
                <button type="button" className="secondary-btn" disabled>
                  Request Sent
                </button>
              ) : (
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => handleConnect(String(selectedProfile.user?._id || ''))}
                  disabled={connectingId === String(selectedProfile.user?._id || '')}
                >
                  {connectingId === String(selectedProfile.user?._id || '')
                    ? 'Connecting...'
                    : 'Connect'}
                </button>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
};

export default ExplorePage;
