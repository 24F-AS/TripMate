import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AppContext = createContext(null);

const getInitialTheme = () => {
  const savedTheme = localStorage.getItem('tm_theme');

  if (savedTheme === 'dark') return true;
  if (savedTheme === 'light') return false;

  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

export const AppProvider = ({ children }) => {
  const [currentPage, setCurrentPage] = useState('home');
  const [isDark, setIsDark] = useState(getInitialTheme);
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('tm_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [toast, setToast] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    document.body.classList.toggle('dark', isDark);
    localStorage.setItem('tm_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('tm_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('tm_user');
    }
  }, [user]);

  const nav = (page) => setCurrentPage(page);

  const login = (userData) => {
    setUser(userData);
    setCurrentPage('home');
    localStorage.setItem('tm_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setUnreadCount(0);
    setCurrentPage('home');
    localStorage.removeItem('tm_user');
  };

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__tmToastTimer);
    window.__tmToastTimer = window.setTimeout(() => setToast(''), 3000);
  };

  const value = useMemo(
    () => ({
      currentPage,
      isDark,
      user,
      toast,
      unreadCount,
      setUnreadCount,
      nav,
      login,
      logout,
      showToast,
      setUser,
      setIsDark,
      setToast,
    }),
    [currentPage, isDark, user, toast, unreadCount]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => useContext(AppContext);
