import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);

  const calculateStrength = (pass) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  useEffect(() => {
    setPasswordStrength(calculateStrength(formData.password));
  }, [formData.password]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password.length < 8 || formData.password !== formData.confirmPassword) {
      setError('Passwords must match and be at least 8 characters.');
      return;
    }
    setIsLoading(true);
    setError('');

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
      setTimeout(() => navigate('/login'), 3000); // Auto redirect after 3s
    }, 1500);
  };

  const getStrengthColor = () => {
    if (passwordStrength <= 1) return 'bg-red-500';
    if (passwordStrength === 2) return 'bg-yellow-500';
    if (passwordStrength === 3) return 'bg-green-400';
    return 'bg-green-600';
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      
      <div className="absolute inset-0 bg-warm-aura pointer-events-none z-0" />
      <div className="absolute inset-0 bg-matrix opacity-40 pointer-events-none z-0" />

      <div className="relative z-10 w-full max-w-[440px]">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 md:p-10 rounded-3xl border border-border shadow-float"
        >
          {!isSuccess ? (
            <>
              <div className="text-center mb-8">
                <div className="w-12 h-12 bg-cobalt-50 rounded-xl flex items-center justify-center mx-auto mb-4 border border-cobalt-100">
                  <Lock className="w-6 h-6 text-cobalt-600" />
                </div>
                <h2 className="text-2xl font-bold text-navy-900 tracking-tight mb-2">Set new password</h2>
                <p className="text-navy-500 text-sm">Must be at least 8 characters long.</p>
              </div>

              {error && (
                <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-navy-900">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Enter new password"
                      className="w-full pl-11 pr-11 py-3.5 bg-ivory-50 border border-border rounded-xl text-navy-900 placeholder:text-navy-300 focus:outline-none focus:border-cobalt-500 focus:ring-2 focus:ring-cobalt-100 transition-all text-sm font-medium"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-700">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {formData.password && (
                    <div className="flex gap-1.5 h-1.5 mt-2">
                      {[1, 2, 3, 4].map((level) => (
                        <div key={level} className={`flex-1 rounded-full transition-all duration-300 ${passwordStrength >= level ? getStrengthColor() : 'bg-ivory-300'}`} />
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-navy-900">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      placeholder="Confirm new password"
                      className="w-full pl-11 pr-11 py-3.5 bg-ivory-50 border border-border rounded-xl text-navy-900 placeholder:text-navy-300 focus:outline-none focus:border-cobalt-500 focus:ring-2 focus:ring-cobalt-100 transition-all text-sm font-medium"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-navy-900 hover:bg-navy-800 text-white font-bold text-[15px] rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Reset Password'}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-navy-900 mb-2">Password Reset</h2>
              <p className="text-navy-500 text-sm mb-4 leading-relaxed">
                Your password has been successfully reset. Redirecting to login...
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ResetPassword;
