import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModal, setAuthModal] = useState({ isOpen: false, initialTab: 'login' });

  // Load existing token & verify user on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('infobullets_token');
      const storedUser = localStorage.getItem('infobullets_user');

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));

          // Verify with server in background
          const res = await api.get('/auth/me');
          if (res?.success && res?.user) {
            setUser(res.user);
            localStorage.setItem('infobullets_user', JSON.stringify(res.user));
          }
        } catch {
          // Token invalid or expired
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();

    // Listen for 401 unauthorized events from Axios interceptor
    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
      localStorage.removeItem('infobullets_token');
      localStorage.removeItem('infobullets_user');
      window.dispatchEvent(new CustomEvent('auth:logout'));
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res?.success && res?.token) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('infobullets_token', res.token);
      localStorage.setItem('infobullets_user', JSON.stringify(res.user));
      closeAuthModal();
      return res.user;
    }
    throw new Error(res?.message || 'Login failed');
  };

  const register = async (name, email, password, passwordConfirmation) => {
    const res = await api.post('/auth/register', { 
      name, 
      email, 
      password, 
      passwordConfirmation: passwordConfirmation || password 
    });
    if (res?.success && res?.token) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('infobullets_token', res.token);
      localStorage.setItem('infobullets_user', JSON.stringify(res.user));
      closeAuthModal();
      return res.user;
    }
    throw new Error(res?.message || 'Registration failed');
  };

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('infobullets_token');
    localStorage.removeItem('infobullets_user');
    window.dispatchEvent(new CustomEvent('auth:logout'));
  }, []);

  const forgotPassword = async (email) => {
    const res = await api.post('/auth/forgot-password', { email });
    if (res?.success) {
      return res;
    }
    throw new Error(res?.message || 'Failed to dispatch reset email');
  };

  const resetPassword = async (tokenString, password, passwordConfirmation) => {
    const res = await api.post('/auth/reset-password', { 
      token: tokenString, 
      password, 
      passwordConfirmation 
    });
    if (res?.success) {
      return res;
    }
    throw new Error(res?.message || 'Failed to reset password');
  };

  const changePassword = async (currentPassword, newPassword, passwordConfirmation) => {
    const res = await api.post('/auth/change-password', {
      currentPassword,
      newPassword,
      passwordConfirmation
    });
    if (res?.success) {
      return res;
    }
    throw new Error(res?.message || 'Failed to change password');
  };

  const updateProfile = async (name, email) => {
    const res = await api.put('/auth/profile', { name, email });
    if (res?.success && res?.user) {
      setUser(res.user);
      localStorage.setItem('infobullets_user', JSON.stringify(res.user));
      return res.user;
    }
    throw new Error(res?.message || 'Failed to update profile');
  };

  const deleteAccount = async (confirmText = 'DELETE') => {
    const res = await api.delete('/auth/account', {
      data: { confirmText }
    });
    if (res?.success) {
      logout();
      return res;
    }
    throw new Error(res?.message || 'Failed to delete account');
  };

  const updatePreferences = async (preferences) => {
    const res = await api.put('/auth/preferences', preferences);
    if (res?.success && res?.preferences) {
      const updatedUser = { ...user, preferences: res.preferences };
      setUser(updatedUser);
      localStorage.setItem('infobullets_user', JSON.stringify(updatedUser));
      return res.preferences;
    }
    throw new Error(res?.message || 'Failed to update preferences');
  };

  const getOAuthStatus = async () => {
    try {
      const res = await api.get('/auth/oauth-status');
      return res;
    } catch {
      return {
        googleConfigured: false,
        message: 'Google OAuth credentials not configured on server.'
      };
    }
  };

  const openAuthModal = (initialTab = 'login') => {
    setAuthModal({ isOpen: true, initialTab });
  };

  const closeAuthModal = () => {
    setAuthModal({ isOpen: false, initialTab: 'login' });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        loading,
        login,
        register,
        logout,
        forgotPassword,
        resetPassword,
        changePassword,
        updateProfile,
        deleteAccount,
        updatePreferences,
        getOAuthStatus,
        authModal,
        openAuthModal,
        closeAuthModal
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
