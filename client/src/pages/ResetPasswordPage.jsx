import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, ShieldCheck, AlertCircle, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { resetPassword } = useAuth();

  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Extract token from query params or URL hash
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const queryToken = params.get('token') || params.get('access_token');
    if (queryToken) {
      setToken(queryToken);
      return;
    }

    if (location.hash) {
      const hashParams = new URLSearchParams(location.hash.substring(1));
      const hashToken = hashParams.get('access_token') || hashParams.get('token');
      if (hashToken) {
        setToken(hashToken);
      }
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (password !== passwordConfirmation) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      await resetPassword(token, password, passwordConfirmation);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err) {
      setError(err.message || 'Failed to update password. Your recovery link may have expired.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-page-container">
        <div className="auth-page-brand">
          <Link to="/" className="auth-brand-link" title="Return to InfoBullets Home">
            <span className="brand-name">
              Info<span className="brand-highlight">Bullets</span>
            </span>
            <span className="auth-brand-badge">EDITORIAL DISPATCH</span>
          </Link>
          <h1 className="auth-page-title">Set New Password</h1>
          <p className="auth-page-subtitle">
            Create a secure password for your InfoBullets reader account.
          </p>
        </div>

        <div className="auth-card editorial-card">
          {error && (
            <div className="auth-feedback-box error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="auth-feedback-box success" role="status">
              <CheckCircle2 size={16} className="gold-text" />
              <span>
                Your password has been successfully reset! Redirecting to login...
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-page-form">
              {!token && (
                <div className="auth-field-group">
                  <label htmlFor="reset-token">Recovery Token / Code</label>
                  <div className="input-field-wrapper">
                    <input
                      id="reset-token"
                      type="text"
                      required
                      placeholder="Paste recovery token if not pre-filled"
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="auth-field-group">
                <label htmlFor="new-password">New Password (Min 8 Characters)</label>
                <div className="input-field-wrapper">
                  <Lock size={16} className="field-icon gold-text" />
                  <input
                    id="new-password"
                    type="password"
                    required
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <div className="auth-field-group">
                <label htmlFor="confirm-new-password">Confirm New Password</label>
                <div className="input-field-wrapper">
                  <ShieldCheck size={16} className="field-icon gold-text" />
                  <input
                    id="confirm-new-password"
                    type="password"
                    required
                    placeholder="Confirm new password"
                    value={passwordConfirmation}
                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                    minLength={8}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-auth-primary"
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? 'Updating Password...' : 'Save New Password'}</span>
                <ArrowRight size={16} />
              </button>
            </form>
          )}

          <div className="auth-card-footer">
            <Link to="/login" className="auth-nav-link">
              Return to Sign In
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

export default ResetPasswordPage;

