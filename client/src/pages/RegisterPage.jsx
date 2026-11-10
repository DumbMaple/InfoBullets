import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ShieldCheck, AlertCircle, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, isAuthenticated, getOAuthStatus } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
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

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (password !== passwordConfirmation) {
      setError('Password confirmation does not match the password.');
      return;
    }

    setIsSubmitting(true);

    try {
      await register(name.trim(), email.trim(), password, passwordConfirmation);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try a different email or verify your connection.');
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
          'Google OAuth credentials are not configured on this server. Please create an account using email and password.'
        );
      } else {
        window.location.href = '/api/auth/google';
      }
    } catch {
      setNotice('Google OAuth is currently unavailable. Please register using email & password.');
    } finally {
      setOauthChecking(false);
    }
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
          <h1 className="auth-page-title">Create Reader Account</h1>
          <p className="auth-page-subtitle">
            Join InfoBullets to sync bookmarks, customize your wire categories, and engage with community dispatches.
          </p>
        </div>

        <div className="auth-card editorial-card">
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
              <label htmlFor="reg-name">Full Display Name</label>
              <div className="input-field-wrapper">
                <User size={16} className="field-icon gold-text" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="auth-field-group">
              <label htmlFor="reg-email">Email Address</label>
              <div className="input-field-wrapper">
                <Mail size={16} className="field-icon gold-text" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  placeholder="alex.rivera@editorial.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="auth-field-group">
              <label htmlFor="reg-password">Password (Minimum 8 Characters)</label>
              <div className="input-field-wrapper">
                <Lock size={16} className="field-icon gold-text" />
                <input
                  id="reg-password"
                  type="password"
                  required
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                />
              </div>
            </div>

            <div className="auth-field-group">
              <label htmlFor="reg-password-confirm">Confirm Password</label>
              <div className="input-field-wrapper">
                <ShieldCheck size={16} className="field-icon gold-text" />
                <input
                  id="reg-password-confirm"
                  type="password"
                  required
                  placeholder="Repeat your password"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-auth-primary"
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? 'Creating Reader Account...' : 'Complete Registration'}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="auth-divider">
            <span>or sign up with</span>
          </div>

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
            <span>{oauthChecking ? 'Verifying...' : 'Sign up with Google'}</span>
          </button>

          <div className="auth-card-footer">
            <span>Already have an account?</span>
            <Link to="/login" className="auth-nav-link">
              Sign In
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

export default RegisterPage;

