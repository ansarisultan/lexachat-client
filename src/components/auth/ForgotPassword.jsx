import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, AlertCircle, CheckCircle, ArrowRight, Bot } from 'lucide-react';
import apiService from '../../services/apiService';

const getApiError = (error) => {
  const data = error?.response?.data;
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors[0]?.msg || 'Failed to send reset link';
  }
  return 'Failed to send reset link';
};

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [resetUrl, setResetUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setResetUrl('');
    setIsLoading(true);

    try {
      const response = await apiService.post('/auth/forgot-password', { email });
      setSuccessMessage(response.data?.message || 'Reset link sent if your account exists.');
      setResetUrl(response.data?.data?.resetUrl || '');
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
          <h1 className="mt-4 text-2xl font-bold text-white">Forgot Password</h1>
          <p className="text-gray-400 text-sm mt-2">Enter your account email to receive a reset link.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span className="text-sm text-red-400">{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 rounded-lg bg-neon-green/10 border border-neon-green/30 flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-neon-green mt-0.5" />
            <div className="text-sm text-neon-green">
              <p>{successMessage}</p>
              {resetUrl && (
                <a
                  href={resetUrl}
                  className="underline text-electric-cyan break-all"
                >
                  {resetUrl}
                </a>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm text-gray-300">Email Address</span>
            <div className="relative mt-2">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-card-bg/60 border border-gray-700 rounded-lg pl-10 pr-3 py-3 text-gray-200 focus:outline-none focus:border-electric-cyan/50"
              />
            </div>
          </label>

          <button type="submit" disabled={isLoading} className="w-full rounded-lg bg-gradient-to-r from-electric-cyan to-neon-purple py-3 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
            {isLoading ? 'Sending...' : 'Send Reset Link'}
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

export default ForgotPassword;
