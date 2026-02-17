import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bot, AlertCircle, CheckCircle } from 'lucide-react';
import apiService from '../../services/apiService';

const getApiError = (error) => {
  const data = error?.response?.data;
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }
  return 'Failed to verify email.';
};

const VerifyEmail = () => {
  const { token } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setError('Verification token is missing from URL.');
        setIsLoading(false);
        return;
      }

      try {
        const response = await apiService.get(`/auth/verify-email/${token}`);
        setMessage(response.data?.message || 'Email verified successfully. You can now log in.');
      } catch (verifyError) {
        setError(getApiError(verifyError));
      } finally {
        setIsLoading(false);
      }
    };

    void verify();
  }, [token]);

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
          <h1 className="mt-4 text-2xl font-bold text-white">Email Verification</h1>
        </div>

        {isLoading && <p className="text-gray-300 text-center">Verifying your email...</p>}

        {!isLoading && error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span className="text-sm text-red-400">{error}</span>
          </div>
        )}

        {!isLoading && message && (
          <div className="mb-4 p-3 rounded-lg bg-neon-green/10 border border-neon-green/30 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-neon-green" />
            <span className="text-sm text-neon-green">{message}</span>
          </div>
        )}

        {!isLoading && (
          <div className="text-center">
            <Link to="/login" className="text-sm text-electric-cyan hover:text-neon-purple">
              Go to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
