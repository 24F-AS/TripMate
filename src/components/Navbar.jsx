import { useEffect, useMemo, useState } from 'react';
import { connectionAPI, messageAPI } from '../services/api';
import { useApp } from '../context/AppContext';

const navItems = [
  { key: 'home', label: 'Home', icon: '🏠' },
  { key: 'explore', label: 'Explore', icon: '🧭' },
  { key: 'mytrips', label: 'My Trips', icon: '🗺️' },
  { key: 'matches', label: 'Matches', icon: '🤝' },
  { key: 'chat', label: 'Chat', icon: '💬', badgeType: 'messages' },
  { key: 'notifications', label: 'Notifications', icon: '🔔', badgeType: 'notifications' },
  { key: 'profile', label: 'Profile', icon: '👤' },
  { key: 'developers', label: 'Developers', icon: '🛠️' },
];

const Navbar = () => {
  const {
    currentPage,
    nav,
    user,
    logout,
    isDark,
    setIsDark,
    unreadCount,
    setUnreadCount,
  } = useApp();
  const [pendingCount, setPendingCount] = useState(0);

  const userId = useMemo(() => user?._id || '', [user]);

  useEffect(() => {
    if (!user?.email) {
      setPendingCount(0);
      return undefined;
    }

    let isMounted = true;

    const fetchPending = async () => {
      try {
        const response = await connectionAPI.getPending(user.email);
        if (isMounted) {
          setPendingCount(response.data.count || response.data.data?.length || 0);
        }
      } catch (error) {
        if (isMounted) {
          setPendingCount(0);
        }
      }
    };

    fetchPending();
    const interval = window.setInterval(fetchPending, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, [user?.email]);

  useEffect(() => {
    if (!userId) {
      setUnreadCount(0);
      return undefined;
    }

    let isMounted = true;

    const fetchUnread = async () => {
      try {
        const response = await messageAPI.getByUserId(userId);
        const messages = response.data.data || [];
        const unreadMessages = messages.filter(
          (message) => String(message.receiver?._id || message.receiver) === String(userId) && !message.read
        );

        if (isMounted) {
          setUnreadCount(unreadMessages.length);
        }
      } catch (error) {
        if (isMounted) {
          setUnreadCount(0);
        }
      }
    };

    fetchUnread();
    const interval = window.setInterval(fetchUnread, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, [userId, setUnreadCount]);

  const handleNav = (page) => {
    nav(page);
    if (page === 'chat') {
      setUnreadCount(0);
    }
  };

  if (!user) return null;

  return (
    <header className="navbar">
      <div className="navbar-brand" onClick={() => handleNav('home')} role="button" tabIndex={0}>
        <span className="navbar-logo">TripMate</span>
        <span className="navbar-tagline">Travel together, better</span>
      </div>

      <nav className="navbar-nav">
        {navItems.map((item) => {
          const badgeCount =
            item.badgeType === 'messages'
              ? unreadCount
              : item.badgeType === 'notifications'
                ? pendingCount
                : 0;

          return (
            <button
              key={item.key}
              type="button"
              className={`nav-item ${currentPage === item.key ? 'active' : ''}`}
              onClick={() => handleNav(item.key)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {badgeCount > 0 ? <span className="badge">{badgeCount > 99 ? '99+' : badgeCount}</span> : null}
            </button>
          );
        })}
      </nav>

      <div className="navbar-actions">
        <button
          type="button"
          className="theme-toggle"
          onClick={() => setIsDark((prev) => !prev)}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>

        <button type="button" className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;
