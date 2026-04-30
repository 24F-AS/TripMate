import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { userAPI } from '../services/api';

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

const getInitials = (name = '') => {
  const parts = String(name).trim().split(' ').filter(Boolean);
  if (!parts.length) return 'TM';
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join('');
};

const ProfilePage = () => {
  const { user, setUser, showToast } = useApp();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    name: '',
    age: '',
    location: '',
    bio: '',
    travelStyle: 'budget',
    budget: '',
    interests: [],
  });
  const [customInterest, setCustomInterest] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    if (!user) return;

    setForm({
      name: user.name || '',
      age: user.age || '',
      location: user.location || '',
      bio: user.bio || '',
      travelStyle: user.travelStyle || 'budget',
      budget: user.budget || '',
      interests: user.interests || [],
    });
    setAvatarPreview(user.avatar || '');
  }, [user]);

  const selectedInterestCount = useMemo(() => form.interests.length, [form.interests.length]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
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

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    if (!user?.email) return;

    try {
      setSaving(true);

      const payload = {
        ...form,
        age: form.age ? Number(form.age) : undefined,
        budget: form.budget ? Number(form.budget) : 0,
      };

      const response = await userAPI.update(user.email, payload);
      setUser(response.data.data);
      showToast('Profile updated successfully');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !user?.email) return;

    const reader = new FileReader();
    reader.onload = () => {
      setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);

    try {
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await userAPI.uploadAvatar(user.email, formData);
      setUser(response.data.data);
      setAvatarPreview(response.data.data.avatar || '');
      showToast('Profile photo updated!');
    } catch (error) {
      setAvatarPreview(user.avatar || '');
      showToast(error.response?.data?.message || 'Failed to upload profile photo');
    } finally {
      event.target.value = '';
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    if (!user?.email) return;

    try {
      setChangingPassword(true);
      await userAPI.changePassword(user.email, passwordForm);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
      });
      setShowPasswordForm(false);
      showToast('Password changed successfully');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <section className="profile-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Profile</p>
          <h1>Make your traveler profile stand out</h1>
        </div>
      </div>

      <div className="dashboard-grid profile-layout">
        <div className="panel profile-summary-panel">
          <div className="profile-avatar-wrap">
            <button type="button" className="avatar-upload-btn" onClick={handleAvatarClick}>
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={user?.name || 'Profile'}
                  className="avatar-circle"
                />
              ) : (
                <div className="avatar-placeholder">{getInitials(user?.name)}</div>
              )}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleAvatarChange}
            />
            <button type="button" className="text-btn" onClick={handleAvatarClick}>
              Change Photo
            </button>
          </div>

          <div className="profile-summary-card">
            <h2>{user?.name || 'Traveler'}</h2>
            <p>{user?.email}</p>
            <div className="user-card-meta">
              <span className="pill">{user?.travelStyle || 'budget'}</span>
              <span className="pill">⭐ {Number(user?.rating || 0).toFixed(1)}</span>
              {user?.verified ? <span className="pill verified">Verified</span> : null}
            </div>

            <button
              type="button"
              className="text-btn profile-password-toggle"
              onClick={() => setShowPasswordForm((prev) => !prev)}
            >
              {showPasswordForm ? 'Hide Password Change' : 'Change Password'}
            </button>

            {showPasswordForm ? (
              <form className="profile-form password-inline-form" onSubmit={handlePasswordChange}>
                <label>
                  <span>Current Password</span>
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(event) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        currentPassword: event.target.value,
                      }))
                    }
                    required
                  />
                </label>

                <label>
                  <span>New Password</span>
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(event) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        newPassword: event.target.value,
                      }))
                    }
                    minLength={6}
                    required
                  />
                </label>

                <button type="submit" className="secondary-btn" disabled={changingPassword}>
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            ) : null}
          </div>
        </div>

        <div className="panel">
          <form className="profile-form" onSubmit={handleSaveProfile}>
            <div className="form-row two-col">
              <label>
                <span>Name</span>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                />
              </label>

              <label>
                <span>Age</span>
                <input
                  type="number"
                  name="age"
                  value={form.age}
                  onChange={handleChange}
                  min="18"
                  max="100"
                  placeholder="24"
                />
              </label>
            </div>

            <label>
              <span>Location</span>
              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Kolkata, India"
              />
            </label>

            <label>
              <span>Bio</span>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                rows="4"
                placeholder="Tell other travelers how you like to explore."
              />
            </label>

            <div className="form-row two-col">
              <label>
                <span>Travel Style</span>
                <select
                  name="travelStyle"
                  value={form.travelStyle}
                  onChange={handleChange}
                >
                  {TRAVEL_STYLE_OPTIONS.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Budget</span>
                <input
                  type="number"
                  name="budget"
                  value={form.budget}
                  onChange={handleChange}
                  min="0"
                  placeholder="50000"
                />
              </label>
            </div>

            <div className="form-section">
              <div className="field-head">
                <span className="field-label">Interests</span>
                <small>{selectedInterestCount}/8 selected</small>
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
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ProfilePage;
