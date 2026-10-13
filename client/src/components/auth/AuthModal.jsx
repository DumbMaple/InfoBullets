import React, { useState, useEffect } from 'react';
import { X, Lock, Mail, User, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AuthModal = () => {
  const { authModal, closeAuthModal, login, register } = useAuth();
  const [tab, setTab] = useState(authModal.initialTab || 'login');
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (authModal.isOpen) {
      setTab(authModal.initialTab || 'login');
      setError('');
    }
  }, [authModal]);

  if (!authModal.isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (tab === 'login') {
        await login(email, password);
      } else {
        if (!name.trim()) {
          setError('Please provide your name');
          setIsSubmitting(false);
          return;
        }
        await register(name, email, password);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemo = () => {
    setName('Alex Rivera (CSE AI)');
    setEmail('alex@example.com');
    setPassword('securePassword2026');
    setError('');
  };

  return (
    <div className="auth-overlay" onClick={closeAuthModal}>
      <div
        className="auth-modal glass-panel"
        id="user-auth-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="auth-modal-header">
          <div className="auth-brand-badge">
            <span className="logo-dot blue"></span>
            <span className="logo-dot indigo"></span>
            <span className="auth-brand-title">InfoBullets ID</span>
          </div>
          <button
            className="auth-close-btn"
            id="auth-modal-close-btn"
            onClick={closeAuthModal}
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="auth-tabs-row">
          <button
            className={`auth-tab-btn ${tab === 'login' ? 'active' : ''}`}
            id="tab-sign-in"
            onClick={() => {
              setTab('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            className={`auth-tab-btn ${tab === 'register' ? 'active' : ''}`}
            id="tab-create-account"
            onClick={() => {
              setTab('register');
              setError('');
            }}
          >
            Create Account
          </button>
        </div>

        {/* Demo Fast-Fill Helper */}
        <div className="demo-helper-strip">
          <Sparkles size={14} className="sparkle-icon" />
          <span>Evaluating the project?</span>
          <button
            type="button"
            className="demo-autofill-btn"
            id="auth-demo-autofill-btn"
            onClick={handleFillDemo}
          >
            Autofill Demo Account
          </button>
        </div>

        {/* Error Feedback */}
        {error && (
          <div className="auth-error-box" id="auth-error-feedback">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="auth-form" id="user-auth-form">
          {tab === 'register' && (
            <div className="input-group">
              <label htmlFor="auth-name-input">Full Name</label>
              <div className="input-field-wrapper">
                <User size={16} className="field-icon" />
                <input
                  id="auth-name-input"
                  type="text"
                  placeholder="e.g. Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="input-group">
            <label htmlFor="auth-email-input">Email Address</label>
            <div className="input-field-wrapper">
              <Mail size={16} className="field-icon" />
              <input
                id="auth-email-input"
                type="email"
                placeholder="name@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="auth-password-input">Password</label>
            <div className="input-field-wrapper">
              <Lock size={16} className="field-icon" />
              <input
                id="auth-password-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-auth-submit"
            id="auth-submit-btn"
            disabled={isSubmitting}
          >
            <span>{isSubmitting ? 'Authenticating...' : tab === 'login' ? 'Sign In to Portal' : 'Create Account'}</span>
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};
