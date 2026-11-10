import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import apiService from '../services/apiService';
import { redirectToRoute } from '../utils/runtime';
import { safeLocalStorageGet, safeLocalStorageRemove, safeLocalStorageSet } from '../utils/safeStorage';

const AuthContext = createContext();
const USER_CACHE_KEY = 'lexachat-user-cache';

const readCachedUser = () => {
  try {
    const cached = safeLocalStorageGet(USER_CACHE_KEY, '');
    if (!cached) return null;
    const parsed = JSON.parse(cached);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

const persistCachedUser = (nextUser) => {
  try {
    if (!nextUser || typeof nextUser !== 'object') {
      safeLocalStorageRemove(USER_CACHE_KEY);
      return;
    }
    safeLocalStorageSet(USER_CACHE_KEY, JSON.stringify(nextUser));
  } catch {
    // Ignore storage write failures.
  }
};

const parseApiError = (error, fallback) => {
  const data = error?.response?.data;

  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const firstError = data.errors[0];
    if (typeof firstError?.msg === 'string' && firstError.msg.trim()) {
      return firstError.msg;
    }
  }

  return fallback;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const hasToken = Boolean(safeLocalStorageGet('token', ''));
    return hasToken ? readCachedUser() : null;
  });
  const [loading, setLoading] = useState(true);
  const [hasStoredToken, setHasStoredToken] = useState(() => Boolean(safeLocalStorageGet('token', '')));
  const [mode, setMode] = useState(() => {
    return safeLocalStorageGet('chatMode', 'local') || 'local';
  });
  const userRetryTimerRef = useRef(null);

  useEffect(() => {
    // Warm the backend in background to reduce first-login cold-start delay.
    void apiService.get('/health').catch(() => {});

    // Check for existing token
    const token = safeLocalStorageGet('token', '');
    if (token) {
      // Make session mode immediately available while user validation runs.
      setMode('session');
      safeLocalStorageSet('chatMode', 'session');
      loadUser();
    } else {
      persistCachedUser(null);
      setLoading(false);
    }
    return () => {
      if (userRetryTimerRef.current) {
        window.clearTimeout(userRetryTimerRef.current);
      }
    };
  }, []);

  const loadUser = async () => {
    try {
      if (userRetryTimerRef.current) {
        window.clearTimeout(userRetryTimerRef.current);
        userRetryTimerRef.current = null;
      }
      const response = await apiService.get('/auth/me', { timeout: 8000 });
      const nextUser = response.data?.data?.user || null;
      setUser(nextUser);
      persistCachedUser(nextUser);
      setHasStoredToken(true);
      
      // If user is logged in, set mode to session
      setMode('session');
      safeLocalStorageSet('chatMode', 'session');
    } catch (error) {
      console.error('Error loading user:', error);
      const status = error?.response?.status;
      if (status === 401 || status === 403) {
        safeLocalStorageRemove('token');
        apiService.setToken(null);
        setUser(null);
        persistCachedUser(null);
        setHasStoredToken(false);
        setMode('local');
        safeLocalStorageSet('chatMode', 'local');
      } else if (safeLocalStorageGet('token', '') && !userRetryTimerRef.current) {
        userRetryTimerRef.current = window.setTimeout(() => {
          userRetryTimerRef.current = null;
          void loadUser();
        }, 15000);
      }
    } finally {
      setLoading(false);
    }
  };

  const sendSignupOtp = async (email, name) => {
    try {
      const response = await apiService.post('/auth/send-signup-otp', { email, name });
      return { 
        success: true, 
        message: response.data?.message || 'OTP sent to your email.',
        data: response.data?.data 
      };
    } catch (error) {
      return {
        success: false,
        error: parseApiError(error, 'Unable to send OTP right now. Please try again.')
      };
    }
  };

  const verifySignupOtp = async (email, otp) => {
    try {
      const response = await apiService.post('/auth/verify-signup-otp', { email, otp });
      return {
        success: true,
        message: response.data?.message || 'Email verified successfully.'
      };
    } catch (error) {
      return {
        success: false,
        error: parseApiError(error, 'Invalid or expired OTP.')
      };
    }
  };

  const signup = async (userData) => {
    try {
      const response = await apiService.post('/auth/signup', userData);

      if (response.data?.token && response.data?.data?.user) {
        const { token, data } = response.data;
        safeLocalStorageSet('token', token);
        apiService.setToken(token);
        setUser(data.user);
        persistCachedUser(data.user);
        setHasStoredToken(true);
      }

      return {
        success: true,
        message: response.data?.message || 'Signup successful.',
        verifyUrl: response.data?.data?.verifyUrl || ''
      };
    } catch (error) {
      return { 
        success: false, 
        error: parseApiError(error, 'Signup failed') 
      };
    }
  };

  const login = async (email, password) => {
    try {
      const response = await apiService.post('/auth/login', { email, password });
      const { token, data } = response.data;
      
      safeLocalStorageSet('token', token);
      apiService.setToken(token);
      setUser(data.user);
      persistCachedUser(data.user);
      setHasStoredToken(true);
      
      // Switch to session mode on login
      setMode('session');
      safeLocalStorageSet('chatMode', 'session');
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: parseApiError(error, 'Login failed') 
      };
    }
  };

  const logout = async () => {
    try {
      await apiService.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      safeLocalStorageRemove('token');
      safeLocalStorageRemove('chatMode');
      apiService.setToken(null);
      setUser(null);
      persistCachedUser(null);
      setHasStoredToken(false);
      setMode('local');
    }
  };

  const switchMode = (newMode) => {
    // If switching to session mode but not logged in, redirect to login
    if (newMode === 'session' && !user && !hasStoredToken) {
      redirectToRoute('/login');
      return;
    }
    
    setMode(newMode);
    safeLocalStorageSet('chatMode', newMode);
  };

  const updatePreferences = async (preferences) => {
    try {
      const response = await apiService.patch('/auth/preferences', preferences);
      const nextUser = response.data?.data?.user || null;
      setUser(nextUser);
      persistCachedUser(nextUser);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: parseApiError(error, 'Failed to update preferences')
      };
    }
  };

  const updateProfile = async (profile) => {
    try {
      const response = await apiService.patch('/auth/profile', profile);
      const nextUser = response.data?.data?.user || null;
      setUser(nextUser);
      persistCachedUser(nextUser);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: parseApiError(error, 'Failed to update profile')
      };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await apiService.patch('/auth/change-password', {
        currentPassword,
        newPassword
      });
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: parseApiError(error, 'Failed to change password') 
      };
    }
  };

  const value = {
    user,
    loading,
    mode,
    hasStoredToken,
    signup,
    sendSignupOtp,
    verifySignupOtp,
    login,
    logout,
    switchMode,
    updateProfile,
    updatePreferences,
    changePassword,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
