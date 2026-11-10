import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, AlertCircle, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ForgotPasswordPage = () => {
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      const res = await forgotPassword(email.trim());
      setSuccessMessage(
        res?.message || 
        `Password recovery instructions have been dispatched to ${email}. Please check your inbox and spam folder.`
      );
      setEmail('');
    } catch (err) {
      setError(err.message || 'Unable to request password recovery. Please verify your email address.');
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
          <h1 className="auth-page-title">Reset Your Password</h1>
          <p className="auth-page-subtitle">
            Enter your registered email address and we'll dispatch a secure recovery link.
          </p>
        </div>

        <div className="auth-card editorial-card">
          {error && (
            <div className="auth-feedback-box error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="auth-feedback-box success" role="status">
              <CheckCircle2 size={16} className="gold-text" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-page-form">
            <div className="auth-field-group">
              <label htmlFor="reset-email">Email Address</label>
              <div className="input-field-wrapper">
                <Mail size={16} className="field-icon gold-text" />
                <input
                  id="reset-email"
                  type="email"
                  required
                  placeholder="reader@editorial.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-auth-primary"
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? 'Dispatching Recovery Link...' : 'Send Recovery Link'}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="auth-card-footer">
            <span>Remembered your password?</span>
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

export default ForgotPasswordPage;

