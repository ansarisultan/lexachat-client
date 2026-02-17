import React, { createContext, useState, useContext, useEffect } from 'react';
import apiService from '../services/apiService';

const AuthContext = createContext();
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
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(() => {
    return localStorage.getItem('chatMode') || 'local';
  });

  useEffect(() => {
    // Warm the backend in background to reduce first-login cold-start delay.
    void apiService.get('/health').catch(() => {});

    // Check for existing token
    const token = localStorage.getItem('token');
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, []);

  const loadUser = async () => {
    try {
      const response = await apiService.get('/auth/me');
      setUser(response.data?.data?.user || null);
      
      // If user is logged in, set mode to session
      setMode('session');
      localStorage.setItem('chatMode', 'session');
    } catch (error) {
      console.error('Error loading user:', error);
      localStorage.removeItem('token');
      apiService.setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const signup = async (userData) => {
    try {
      const response = await apiService.post('/auth/signup', userData);

      return {
        success: true,
        message: response.data?.message || 'Signup successful. Please verify your email before logging in.',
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
      
      localStorage.setItem('token', token);
      apiService.setToken(token);
      setUser(data.user);
      
      // Switch to session mode on login
      setMode('session');
      localStorage.setItem('chatMode', 'session');
      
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
      localStorage.removeItem('token');
      localStorage.removeItem('chatMode');
      apiService.setToken(null);
      setUser(null);
      setMode('local');
    }
  };

  const switchMode = (newMode) => {
    // If switching to session mode but not logged in, redirect to login
    if (newMode === 'session' && !user) {
      window.location.href = '/login';
      return;
    }
    
    setMode(newMode);
    localStorage.setItem('chatMode', newMode);
  };

  const updatePreferences = async (preferences) => {
    try {
      const response = await apiService.patch('/auth/preferences', preferences);
      setUser(response.data?.data?.user || null);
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
      setUser(response.data?.data?.user || null);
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
    signup,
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
