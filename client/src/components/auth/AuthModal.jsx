import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { X, Lock, Mail, User, Sparkles, AlertCircle, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AuthModal = () => {
  const navigate = useNavigate();
  const { authModal, closeAuthModal, login, register, getOAuthStatus } = useAuth();
  const [tab, setTab] = useState(authModal.initialTab || 'login');
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthChecking, setOauthChecking] = useState(false);

  useEffect(() => {
    if (authModal.isOpen) {
      setTab(authModal.initialTab || 'login');
      setError('');
      setNotice('');
    }
  }, [authModal]);

  if (!authModal.isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (tab === 'register') {
      if (!name.trim()) {
        setError('Please enter your full name');
        return;
      }
      if (password.length < 8) {
        setError('Password must contain at least 8 characters');
        return;
      }
      if (password !== passwordConfirmation) {
        setError('Passwords do not match');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (tab === 'login') {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password, passwordConfirmation);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    setOauthChecking(true);
    try {
      const status = await getOAuthStatus();
      if (!status?.googleConfigured) {
        setNotice(
          status?.message || 
          'Google OAuth credentials are not configured on this server. Please use email & password.'
        );
      } else {
        window.location.href = '/api/auth/google';
      }
    } catch {
      setNotice('Google OAuth is currently unavailable. Please authenticate using email & password.');
    } finally {
      setOauthChecking(false);
    }
  };

  const handleFillDemo = () => {
    setName('Alex Rivera (CSE AI)');
    setEmail('alex@example.com');
    setPassword('securePassword2026');
    setPasswordConfirmation('securePassword2026');
    setError('');
    setNotice('');
  };

  return (
    <div className="auth-overlay" onClick={closeAuthModal}>
      <div
        className="auth-modal editorial-card"
        id="user-auth-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="auth-modal-header">
          <div className="auth-brand-badge">
            <span className="brand-crest-mark mini">
              <span className="crest-bar bar-1"></span>
              <span className="crest-bar bar-2"></span>
              <span className="crest-bar bar-3"></span>
            </span>
            <span className="auth-brand-title">InfoBullets Editorial</span>
          </div>
          <button
            className="auth-close-btn"
            id="auth-modal-close-btn"
            onClick={closeAuthModal}
            aria-label="Close authentication modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="auth-tabs-row">
          <button
            type="button"
            className={`auth-tab-btn ${tab === 'login' ? 'active' : ''}`}
            id="tab-sign-in"
            onClick={() => {
              setTab('login');
              setError('');
              setNotice('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab-btn ${tab === 'register' ? 'active' : ''}`}
            id="tab-create-account"
            onClick={() => {
              setTab('register');
              setError('');
              setNotice('');
            }}
          >
            Create Account
          </button>
        </div>

        {/* Demo Fast-Fill Helper */}
        <div className="demo-helper-strip">
          <Sparkles size={14} className="gold-text" />
          <span>Evaluating the project?</span>
          <button
            type="button"
            className="demo-autofill-btn"
            id="auth-demo-autofill-btn"
            onClick={handleFillDemo}
          >
            Autofill Sample Account
          </button>
        </div>

        {/* Feedback Notices */}
        {error && (
          <div className="auth-error-box" id="auth-error-feedback" role="alert">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="auth-feedback-box notice" role="status">
            <CheckCircle2 size={15} className="gold-text" />
            <span>{notice}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="auth-form" id="user-auth-form">
          {tab === 'register' && (
            <div className="input-group">
              <label htmlFor="modal-name-input">Full Name</label>
              <div className="input-field-wrapper">
                <User size={16} className="field-icon gold-text" />
                <input
                  id="modal-name-input"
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
            <label htmlFor="modal-email-input">Email Address</label>
            <div className="input-field-wrapper">
              <Mail size={16} className="field-icon gold-text" />
              <input
                id="modal-email-input"
                type="email"
                placeholder="name@editorial.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <div className="field-label-row">
              <label htmlFor="modal-password-input">Password</label>
              {tab === 'login' && (
                <button
                  type="button"
                  className="modal-forgot-btn"
                  onClick={() => {
                    closeAuthModal();
                    navigate('/forgot-password');
                  }}
                >
                  Forgot?
                </button>
              )}
            </div>
            <div className="input-field-wrapper">
              <Lock size={16} className="field-icon gold-text" />
              <input
                id="modal-password-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
            </div>
          </div>

          {tab === 'register' && (
            <div className="input-group">
              <label htmlFor="modal-password-confirm">Confirm Password</label>
              <div className="input-field-wrapper">
                <ShieldCheck size={16} className="field-icon gold-text" />
                <input
                  id="modal-password-confirm"
                  type="password"
                  placeholder="Repeat your password"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  required
                  minLength={8}
                />
              </div>
            </div>
          )}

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

        <div className="auth-divider">
          <span>or sign in with</span>
        </div>

        <button
          type="button"
          className="btn-oauth-google"
          onClick={handleGoogleSignIn}
          disabled={oauthChecking}
        >
          <svg className="google-icon" width="16" height="16" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
            />
            <path
              fill="#FBBC05"
              d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 10.8 0 12s.7 2.3 1.9 4.7l3.7-2.9z"
            />
            <path
              fill="#34A853"
              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2-6.4-4.8L1.9 16.4C3.7 20.4 7.5 23 12 23z"
            />
          </svg>
          <span>{oauthChecking ? 'Checking...' : 'Sign in with Google'}</span>
        </button>
      </div>
    </div>
  );
};

export default AuthModal;
