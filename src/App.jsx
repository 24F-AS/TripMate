import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import MyTripsPage from './pages/MyTripsPage';
import MatchesPage from './pages/MatchesPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import DevelopersPage from './pages/DevelopersPage';

const AppShell = () => {
  const { user, currentPage } = useApp();

  if (!user) {
    return (
      <div className="app-shell auth-shell">
        <AuthPage />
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
          <MatchesPage />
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
