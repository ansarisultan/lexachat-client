import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const VerifyEmail = () => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value !== '' && index < 5) document.getElementById(`otp-${index + 1}`).focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) document.getElementById(`otp-${index - 1}`).focus();
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (otp.join('').length !== 6) {
      setError('Please enter the full 6-digit code.');
      return;
    }
    setIsLoading(true);
    setError('');

    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      
      <div className="absolute inset-0 bg-warm-aura pointer-events-none z-0" />
      <div className="absolute inset-0 bg-matrix opacity-40 pointer-events-none z-0" />

      <div className="relative z-10 w-full max-w-[440px]">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 md:p-10 rounded-3xl border border-border shadow-float text-center"
        >
          {!isSuccess ? (
            <>
              <div className="w-16 h-16 bg-cobalt-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Mail className="w-8 h-8 text-cobalt-600" />
              </div>
              
              <h2 className="text-2xl font-bold text-navy-900 mb-2">Verify your email</h2>
              <p className="text-navy-500 text-sm mb-8 leading-relaxed">
                We've sent a verification code to your email.
              </p>

              {error && (
                <div className="mb-6 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium flex items-center justify-center gap-2">
                  <AlertCircle className="w-4 h-4" /> {error}
                </div>
              )}

              <form onSubmit={handleVerify}>
                <div className="flex justify-between gap-1 sm:gap-2 mb-8">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      maxLength="1"
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold bg-ivory-50 border border-border rounded-xl text-navy-900 focus:outline-none focus:border-cobalt-500 focus:ring-2 focus:ring-cobalt-100 transition-all shadow-sm"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || otp.join('').length !== 6}
                  className="w-full py-4 bg-navy-900 hover:bg-navy-800 text-white font-bold text-[15px] rounded-xl transition-all shadow-sm mb-4 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                >
                  {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Verify Email'}
                </button>
              </form>

              <div className="text-sm font-medium">
                <p className="text-navy-500">
                  Didn't receive it?{' '}
                  {countdown > 0 ? (
                    <span className="text-navy-400">Resend in {countdown}s</span>
                  ) : (
                    <button onClick={() => setCountdown(60)} className="font-bold text-cobalt-600 hover:underline">
                      Resend
                    </button>
                  )}
                </p>
              </div>
            </>
          ) : (
            <div className="py-4">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-navy-900 mb-2">Email Verified</h2>
              <p className="text-navy-500 text-sm mb-4 leading-relaxed">
                Your email has been successfully verified. Redirecting to login...
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default VerifyEmail;
