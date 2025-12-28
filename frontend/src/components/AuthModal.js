import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './AuthModal.scss';

const AuthModal = ({ isOpen, onClose, initialMode = 'login' }) => {
  const [mode, setMode] = useState(initialMode);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: ''
  });
  
  const { login, register, loading, error, clearError } = useAuth();

  // Update mode when initialMode changes
  React.useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    let result;
    if (mode === 'login') {
      result = await login({
        email: formData.email,
        password: formData.password
      });
    } else {
      result = await register(formData);
    }
    
    if (result.success) {
      onClose();
      setFormData({
        username: '',
        email: '',
        password: '',
        firstName: '',
        lastName: ''
      });
    }
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    clearError();
  };

  if (!isOpen) return null;

  return (
    <div className="auth-modal">
      <div className="auth-modal__overlay" onClick={onClose}></div>
      <div className="auth-modal__content">
        <div className="auth-modal__header">
          <h2 className="auth-modal__title">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <button className="auth-modal__close" onClick={onClose}>
            ×
          </button>
        </div>

        <form className="auth-modal__form" onSubmit={handleSubmit}>
          {error && (
            <div className="auth-modal__error">
              {error}
            </div>
          )}

          {mode === 'register' && (
            <>
              <div className="auth-modal__row">
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    className="form-input"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="Enter your first name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    className="form-input"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="Enter your last name"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Username *</label>
                <input
                  type="text"
                  name="username"
                  className="form-input"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="Choose a username"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              type="email"
              name="email"
              className="form-input"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <input
              type="password"
              name="password"
              className="form-input"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Enter your password"
              minLength="6"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn--primary auth-modal__submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="auth-modal__spinner"></span>
                {mode === 'login' ? 'Signing In...' : 'Creating Account...'}
              </>
            ) : (
              mode === 'login' ? 'Sign In' : 'Create Account'
            )}
          </button>
        </form>

        <div className="auth-modal__footer">
          <p className="auth-modal__switch">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
            <button
              type="button"
              className="auth-modal__switch-btn"
              onClick={switchMode}
            >
              {mode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;