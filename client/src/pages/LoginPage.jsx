import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, AlertCircle, ArrowRight, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, getOAuthStatus } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthChecking, setOauthChecking] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setIsSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify your email and password.');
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
          'Google OAuth credentials are not configured on this server. Please sign in using your email and password.'
        );
      } else {
        // If configured, trigger OAuth flow
        window.location.href = '/api/auth/google';
      }
    } catch {
      setNotice('Google OAuth is currently unavailable. Please sign in using email & password.');
    } finally {
      setOauthChecking(false);
    }
  };

  const handleAutofillDemo = () => {
    setEmail('reader@infobullets.editorial');
    setPassword('EditorialPass2026!');
    setError('');
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-page-container">
        {/* Brand Header */}
        <div className="auth-page-brand">
          <Link to="/" className="auth-brand-link" title="Return to InfoBullets Home">
            <span className="brand-name">
              Info<span className="brand-highlight">Bullets</span>
            </span>
            <span className="auth-brand-badge">EDITORIAL DISPATCH</span>
          </Link>
          <h1 className="auth-page-title">Reader Sign In</h1>
          <p className="auth-page-subtitle">
            Access your personalized wire, synchronized bookmarks, and verified community voting.
          </p>
        </div>

        <div className="auth-card editorial-card">
          {/* Quick Demo Fast-Fill */}
          <div className="demo-helper-strip">
            <Sparkles size={14} className="gold-text" />
            <span>Evaluating the platform?</span>
            <button
              type="button"
              className="demo-autofill-btn"
              onClick={handleAutofillDemo}
            >
              Autofill Sample Account
            </button>
          </div>

          {/* Feedback Notices */}
          {error && (
            <div className="auth-feedback-box error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="auth-feedback-box notice" role="status">
              <CheckCircle2 size={16} className="gold-text" />
              <span>{notice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-page-form">
            <div className="auth-field-group">
              <label htmlFor="login-email">Email Address</label>
              <div className="input-field-wrapper">
                <Mail size={16} className="field-icon gold-text" />
                <input
                  id="login-email"
                  type="email"
                  required
                  placeholder="reader@editorial.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="auth-field-group">
              <div className="field-label-row">
                <label htmlFor="login-password">Password</label>
                <Link to="/forgot-password" className="field-action-link">
                  Forgot Password?
                </Link>
              </div>
              <div className="input-field-wrapper">
                <Lock size={16} className="field-icon gold-text" />
                <input
                  id="login-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-auth-primary"
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Portal'}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="auth-divider">
            <span>or continue with</span>
          </div>

          {/* Optional Google OAuth */}
          <button
            type="button"
            className="btn-oauth-google"
            onClick={handleGoogleSignIn}
            disabled={oauthChecking}
          >
            <svg className="google-icon" width="18" height="18" viewBox="0 0 24 24">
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
            <span>{oauthChecking ? 'Verifying OAuth...' : 'Continue with Google'}</span>
          </button>

          {/* Footer Navigation */}
          <div className="auth-card-footer">
            <span>Don't have an InfoBullets account?</span>
            <Link to="/register" className="auth-nav-link">
              Create Account
            </Link>
          </div>
        </div>

        <div className="auth-page-back">
          <Link to="/" className="back-to-home-link">
            <ArrowLeft size={15} />
            <span>Back to Editorial Wire</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

