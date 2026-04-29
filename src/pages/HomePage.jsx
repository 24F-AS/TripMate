import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { connectionAPI, tripAPI } from '../services/api';
import TripCard from '../components/TripCard';

const HomePage = () => {
  const { user, nav } = useApp();
  const [trips, setTrips] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      if (!user?.email) return;

      try {
        setLoading(true);

        const [tripResponse, connectionResponse] = await Promise.all([
          tripAPI.getByEmail(user.email),
          connectionAPI.getByEmail(user.email),
        ]);

        setTrips(tripResponse.data.data || []);
        setConnections(connectionResponse.data.data || []);
      } catch (error) {
        setTrips([]);
        setConnections([]);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, [user?.email]);

  const nextTrip = trips
    .filter((trip) => new Date(trip.endDate) >= new Date())
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))[0];

  return (
    <section className="home-page">
      <div className="hero-card">
        <div>
          <p className="eyebrow">Welcome back</p>
          <h1>{user?.name ? `${user.name}, your next adventure starts here.` : 'Your next adventure starts here.'}</h1>
          <p>
            Discover compatible travelers, manage your trips, and turn matching plans
            into real memories.
          </p>
        </div>

        <div className="hero-actions">
          <button type="button" className="primary-btn" onClick={() => nav('explore')}>
            Explore Travelers
          </button>
          <button type="button" className="secondary-btn" onClick={() => nav('mytrips')}>
            Manage My Trips
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{trips.length}</span>
          <span className="stat-label">Trips Created</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{connections.length}</span>
          <span className="stat-label">Travel Matches</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{user?.interests?.length || 0}</span>
          <span className="stat-label">Profile Interests</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>Upcoming Trip</h2>
            <button type="button" className="text-btn" onClick={() => nav('mytrips')}>
              View all
            </button>
          </div>

          {loading ? (
            <p className="muted-text">Loading your trip summary...</p>
          ) : nextTrip ? (
            <TripCard trip={nextTrip} />
          ) : (
            <div className="empty-card">
              <p>No upcoming trips yet.</p>
              <button type="button" className="primary-btn" onClick={() => nav('mytrips')}>
                Create Your First Trip
              </button>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Quick Actions</h2>
          </div>

          <div className="quick-actions">
            <button type="button" className="quick-action-card" onClick={() => nav('explore')}>
              <span>🧭</span>
              <strong>Explore matches</strong>
              <p>Find travelers heading somewhere similar.</p>
            </button>

            <button type="button" className="quick-action-card" onClick={() => nav('matches')}>
              <span>🤝</span>
              <strong>Open matches</strong>
              <p>See who you have already connected with.</p>
            </button>

            <button type="button" className="quick-action-card" onClick={() => nav('chat')}>
              <span>💬</span>
              <strong>Continue chatting</strong>
              <p>Pick up conversations with your travel circle.</p>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomePage;
