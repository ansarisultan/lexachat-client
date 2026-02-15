import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Lock, Eye, EyeOff, AlertCircle, CheckCircle, ArrowRight, Bot } from 'lucide-react';
import apiService from '../../services/apiService';

const getApiError = (error) => {
  const data = error?.response?.data;
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors[0]?.msg || 'Failed to reset password';
  }
  return 'Failed to reset password';
};

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!token) {
      setError('Reset token is missing from URL.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiService.patch(`/auth/reset-password/${token}`, { password });
      const authToken = response.data?.token;
      const user = response.data?.data?.user;

      setSuccessMessage('Password reset successful.');

      if (authToken) {
        localStorage.setItem('token', authToken);
        apiService.setToken(authToken);
        localStorage.setItem('chatMode', 'session');
        window.location.href = '/chat?mode=session';
        return;
      }

      if (user) {
        navigate('/chat?mode=session');
        return;
      }

      setTimeout(() => navigate('/login'), 1000);
    } catch (submitError) {
      setError(getApiError(submitError));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-800 bg-secondary-bg/90 p-8">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <Bot className="w-6 h-6 text-electric-cyan" />
            <span className="text-2xl font-bold bg-gradient-to-r from-electric-cyan to-neon-purple bg-clip-text text-transparent">
              LexaChat
            </span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-white">Reset Password</h1>
          <p className="text-gray-400 text-sm mt-2">Choose a new password for your account.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span className="text-sm text-red-400">{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 rounded-lg bg-neon-green/10 border border-neon-green/30 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-neon-green" />
            <span className="text-sm text-neon-green">{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm text-gray-300">New Password</span>
            <div className="relative mt-2">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New password"
                className="w-full bg-card-bg/60 border border-gray-700 rounded-lg pl-10 pr-10 py-3 text-gray-200 focus:outline-none focus:border-electric-cyan/50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          <label className="block">
            <span className="text-sm text-gray-300">Confirm New Password</span>
            <div className="relative mt-2">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                className="w-full bg-card-bg/60 border border-gray-700 rounded-lg pl-10 pr-10 py-3 text-gray-200 focus:outline-none focus:border-electric-cyan/50"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          <p className="text-xs text-gray-500">
            Password must be at least 6 characters, include one uppercase letter and one number.
          </p>

          <button type="submit" disabled={isLoading} className="w-full rounded-lg bg-gradient-to-r from-electric-cyan to-neon-purple py-3 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
            {isLoading ? 'Resetting...' : 'Reset Password'}
            {!isLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/login" className="text-sm text-electric-cyan hover:text-neon-purple">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
