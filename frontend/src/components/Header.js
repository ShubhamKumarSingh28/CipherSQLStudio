import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './AuthModal';
import './Header.scss';

const Header = () => {
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const { user, logout, isAuthenticated } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const handleAuthClick = (mode) => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <header className="header">
        <div className="container">
          <div className="header__content">
            <Link to="/" className="header__logo">
              <span className="header__logo-icon">CS</span>
              <span className="header__logo-text">CipherSQLStudio</span>
            </Link>
            
            <nav className="header__nav">
              {!isHomePage && (
                <Link 
                  to="/" 
                  className="header__nav-link"
                >
                  Assignments
                </Link>
              )}
              
              {isAuthenticated && location.pathname !== '/dashboard' && (
                <Link 
                  to="/dashboard" 
                  className="header__nav-link"
                >
                  Dashboard
                </Link>
              )}
              
              {isAuthenticated ? (
                <div className="header__user">
                  <span className="header__user-name">
                    {user?.profile?.firstName || user?.username}
                  </span>
                  <button 
                    className="btn btn--secondary btn--small"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="header__auth">
                  <button 
                    className="btn btn--secondary btn--small"
                    onClick={() => handleAuthClick('login')}
                  >
                    Login
                  </button>
                  <button 
                    className="btn btn--primary btn--small"
                    onClick={() => handleAuthClick('register')}
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </nav>
          </div>
        </div>
      </header>
      
      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
      />
    </>
  );
};

export default Header;