import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import SOSButton from './components/SOSButton';
import AuthPage from './pages/AuthPage';
import IntroScreen from './pages/IntroScreen';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import MyTripsPage from './pages/MyTripsPage';
import MatchesPage from './pages/MatchesPage';
import MapScreen from './pages/MapScreen';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import DevelopersPage from './pages/DevelopersPage';

const AppShell = () => {
  const { user, currentPage } = useApp();
  const [hasSeenIntro, setHasSeenIntro] = useState(false);
  const [activeMapMatch, setActiveMapMatch] = useState(null);

  const handleGetStarted = () => {
    setHasSeenIntro(true);
  };

  if (!user) {
    return (
      <div className="app-shell auth-shell">
        {hasSeenIntro ? <AuthPage /> : <IntroScreen onGetStarted={handleGetStarted} />}
        <Toast />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="pages-container">
        <div className={`page ${currentPage === 'home' ? 'active' : ''}`}>
          <HomePage />
        </div>
        <div className={`page ${currentPage === 'explore' ? 'active' : ''}`}>
          <ExplorePage />
        </div>
        <div className={`page ${currentPage === 'mytrips' ? 'active' : ''}`}>
          <MyTripsPage />
        </div>
        <div className={`page ${currentPage === 'matches' ? 'active' : ''}`}>
          <MatchesPage onOpenMap={setActiveMapMatch} />
        </div>
        <div className={`page ${currentPage === 'map' ? 'active' : ''}`}>
          <MapScreen match={activeMapMatch} />
        </div>
        <div className={`page ${currentPage === 'chat' ? 'active' : ''}`}>
          <ChatPage />
        </div>
        <div className={`page ${currentPage === 'profile' ? 'active' : ''}`}>
          <ProfilePage />
        </div>
        <div className={`page ${currentPage === 'notifications' ? 'active' : ''}`}>
          <NotificationsPage />
        </div>
        <div className={`page ${currentPage === 'developers' ? 'active' : ''}`}>
          <DevelopersPage />
        </div>
      </main>

      <SOSButton />
      <Toast />
    </div>
  );
};

const App = () => (
  <AppProvider>
    <AppShell />
  </AppProvider>
);

export default App;
