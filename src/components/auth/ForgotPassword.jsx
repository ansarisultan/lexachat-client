import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    setIsLoading(true);
    setError('');

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* Background Layer */}
      <div className="absolute inset-0 bg-warm-aura pointer-events-none z-0" />
      <div className="absolute inset-0 bg-matrix opacity-40 pointer-events-none z-0" />

      <div className="relative z-10 w-full max-w-[440px]">
        
        <Link to="/login" className="inline-flex items-center gap-2 text-sm font-medium text-navy-500 hover:text-navy-900 transition-colors mb-8 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to login
        </Link>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 md:p-10 rounded-3xl border border-border shadow-float"
        >
          {!isSuccess ? (
            <>
              <div className="text-center mb-8">
                <div className="w-12 h-12 bg-cobalt-50 rounded-xl flex items-center justify-center mx-auto mb-4 border border-cobalt-100">
                  <Mail className="w-6 h-6 text-cobalt-600" />
                </div>
                <h2 className="text-2xl font-bold text-navy-900 tracking-tight mb-2">Forgot password?</h2>
                <p className="text-navy-500 text-sm">No worries, we'll send you reset instructions.</p>
              </div>

              {error && (
                <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-navy-900">Email address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-11 pr-4 py-3.5 bg-ivory-50 border border-border rounded-xl text-navy-900 placeholder:text-navy-300 focus:outline-none focus:border-cobalt-500 focus:ring-2 focus:ring-cobalt-100 transition-all text-sm font-medium"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-navy-900 hover:bg-navy-800 text-white font-bold text-[15px] rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-70 group"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Reset Password
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-navy-900 mb-2">Check your email</h2>
              <p className="text-navy-500 text-sm mb-8 leading-relaxed">
                We've sent a password reset link to <br/>
                <span className="font-bold text-navy-900">{email}</span>
              </p>
              <Link 
                to="/login" 
                className="w-full py-3.5 bg-ivory-100 border border-border text-navy-900 font-bold rounded-xl hover:bg-ivory-200 transition-colors flex items-center justify-center"
              >
                Return to Login
              </Link>
            </div>
          )}
        </motion.div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-navy-400 font-medium">
          <ShieldCheck className="w-4 h-4" />
          <span>Secure connection · HTTPS</span>
        </div>

      </div>
    </div>
  );
};

export default ForgotPassword;
