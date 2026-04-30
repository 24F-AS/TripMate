import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { tripAPI } from '../services/api';
import TripCard from '../components/TripCard';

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

const emptyForm = {
  city: '',
  country: '',
  startDate: '',
  endDate: '',
  budget: '',
  travelStyle: 'budget',
  interests: [],
};

const MyTripsPage = () => {
  const { user, showToast } = useApp();
  const [trips, setTrips] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [customInterest, setCustomInterest] = useState('');
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadTrips = async () => {
      if (!user?.email) return;

      try {
        setLoading(true);
        const response = await tripAPI.getByEmail(user.email);
        setTrips(response.data.data || []);
      } catch (error) {
        setTrips([]);
        showToast(error.response?.data?.message || 'Failed to load trips');
      } finally {
        setLoading(false);
      }
    };

    loadTrips();
  }, [showToast, user?.email]);

  const isEditing = useMemo(() => Boolean(editingId), [editingId]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleInterest = (interest) => {
    setForm((prev) => {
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

    setForm((prev) => {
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

  const resetForm = () => {
    setForm(emptyForm);
    setCustomInterest('');
    setEditingId('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!user?.email) return;

    try {
      setSaving(true);

      const payload = {
        ...form,
        budget: Number(form.budget),
        createdBy: user.email,
        email: user.email,
      };

      if (isEditing) {
        const response = await tripAPI.update(editingId, payload);
        const updatedTrip = response.data.data;
        setTrips((prev) => prev.map((trip) => (trip._id === editingId ? updatedTrip : trip)));
        showToast('Trip updated');
      } else {
        const response = await tripAPI.create(payload);
        const newTrip = response.data.data;
        setTrips((prev) => [newTrip, ...prev]);
        showToast('Trip created successfully');
      }

      resetForm();
    } catch (error) {
      showToast(error.response?.data?.message || 'Unable to save trip');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (trip) => {
    setEditingId(trip._id);
    setForm({
      city: trip.destination?.city || '',
      country: trip.destination?.country || '',
      startDate: trip.startDate ? new Date(trip.startDate).toISOString().slice(0, 10) : '',
      endDate: trip.endDate ? new Date(trip.endDate).toISOString().slice(0, 10) : '',
      budget: trip.budget || '',
      travelStyle: trip.travelStyle || 'budget',
      interests: trip.interests || [],
    });
    setCustomInterest('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (trip) => {
    if (!user?.email) return;

    const confirmed = window.confirm(
      `Delete your trip to ${trip.destination?.city}, ${trip.destination?.country}?`
    );

    if (!confirmed) return;

    try {
      await tripAPI.delete(trip._id, user.email);
      setTrips((prev) => prev.filter((item) => item._id !== trip._id));
      if (editingId === trip._id) {
        resetForm();
      }
      showToast('Trip deleted');
    } catch (error) {
      showToast(error.response?.data?.message || 'Unable to delete trip');
    }
  };

  return (
    <section className="my-trips-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">My Trips</p>
          <h1>{isEditing ? 'Edit your trip' : 'Create a new trip'}</h1>
        </div>

        {isEditing ? (
          <button type="button" className="secondary-btn" onClick={resetForm}>
            Cancel Edit
          </button>
        ) : null}
      </div>

      <div className="dashboard-grid trips-layout">
        <div className="panel">
          <form className="trip-form" onSubmit={handleSubmit}>
            <div className="form-row two-col">
              <label>
                <span>City</span>
                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleInputChange}
                  placeholder="Goa"
                  required
                />
              </label>

              <label>
                <span>Country</span>
                <input
                  type="text"
                  name="country"
                  value={form.country}
                  onChange={handleInputChange}
                  placeholder="India"
                  required
                />
              </label>
            </div>

            <div className="form-row two-col">
              <label>
                <span>Start Date</span>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleInputChange}
                  required
                />
              </label>

              <label>
                <span>End Date</span>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleInputChange}
                  required
                />
              </label>
            </div>

            <div className="form-row two-col">
              <label>
                <span>Budget</span>
                <input
                  type="number"
                  name="budget"
                  value={form.budget}
                  onChange={handleInputChange}
                  placeholder="25000"
                  min="0"
                  required
                />
              </label>

              <label>
                <span>Travel Style</span>
                <select
                  name="travelStyle"
                  value={form.travelStyle}
                  onChange={handleInputChange}
                >
                  {TRAVEL_STYLE_OPTIONS.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-section">
              <div className="field-head">
                <span className="field-label">Interests</span>
                <small>{form.interests.length}/8 selected</small>
              </div>
              <div className="tag-picker">
                {INTEREST_OPTIONS.map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    className={`tag-chip ${form.interests.includes(interest) ? 'selected' : ''}`}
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

              {!!form.interests.length && (
                <div className="tag-row">
                  {form.interests.map((interest) => (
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

            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Trip'}
            </button>
          </form>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Your Trips</h2>
            <span className="muted-text">{trips.length} total</span>
          </div>

          {loading ? (
            <p className="muted-text">Loading your trips...</p>
          ) : trips.length ? (
            <div className="trip-list">
              {trips.map((trip) => (
                <TripCard
                  key={trip._id}
                  trip={trip}
                  showActions
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          ) : (
            <div className="empty-card">
              <p>No trips yet. Create one to start matching with travelers.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default MyTripsPage;
