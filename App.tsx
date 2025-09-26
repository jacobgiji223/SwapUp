import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from './types';
import { Page } from './types';
import { auth } from './firebase';
import { getUser } from './services/firebaseService';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { BrowseSkillsPage } from './pages/BrowseSkillsPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { LocationProvider } from './LocationContext';
import { NgoVolunteersPage } from './pages/NgoVolunteersPage';

const LoadingSpinner: React.FC = () => (
    <div className="fixed inset-0 flex items-center justify-center bg-background z-50">
        <svg className="animate-spin h-10 w-10 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);

const AppContent: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userProfile = await getUser(firebaseUser.uid);
        setCurrentUser(userProfile);
      } else {
        setCurrentUser(null);
      }
      setIsLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLoginSuccess = () => {
    setCurrentPage(Page.Dashboard);
  };

  const handleLogout = async () => {
    await auth.signOut();
    setCurrentPage(Page.Home);
  };

  const handleNavigate = (page: Page) => {
    if (!isLoadingAuth && !currentUser && (page === Page.Dashboard || page === Page.Profile)) {
      setCurrentPage(Page.Login);
    } else {
      setCurrentPage(page);
    }
  };
  
  if (isLoadingAuth) {
    return <LoadingSpinner />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case Page.Home:
        return <HomePage onNavigate={handleNavigate} currentUser={currentUser} />;
      case Page.Browse:
        return <BrowseSkillsPage currentUser={currentUser} />;
      case Page.NgoVolunteers:
        return <NgoVolunteersPage />;
      case Page.Dashboard:
        return currentUser ? <DashboardPage currentUser={currentUser} /> : <LoginPage onLoginSuccess={handleLoginSuccess} />;
      case Page.Profile:
        return currentUser ? <ProfilePage currentUser={currentUser} /> : <LoginPage onLoginSuccess={handleLoginSuccess} />;
      case Page.Login:
        return <LoginPage onLoginSuccess={handleLoginSuccess} />;
      default:
        return <HomePage onNavigate={handleNavigate} currentUser={currentUser} />;
    }
  };

  if (currentPage === Page.Login) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar currentUser={currentUser} onNavigate={handleNavigate} onLogout={handleLogout} />
      <main className="flex-grow">
        {renderPage()}
      </main>
      <Footer />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LocationProvider>
      <AppContent />
    </LocationProvider>
  );
};

export default App;