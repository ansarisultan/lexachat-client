import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bot, Mail, Lock, User, ArrowRight, ArrowLeft, 
  Eye, EyeOff, CheckCircle2, ShieldCheck, AlertCircle, X, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

// --- Animated Header Component (Reused from Landing Page) ---
const AnimatedLeftTitle = () => {
  const [phase, setPhase] = useState('logo'); // logo -> dots -> typing -> done
  const [text, setText] = useState('');
  const targetText = "LexaChat";

  useEffect(() => {
    const logoTimer = setTimeout(() => setPhase('dots'), 1200);
    const dotsTimer = setTimeout(() => setPhase('typing'), 2600);
    return () => {
      clearTimeout(logoTimer);
      clearTimeout(dotsTimer);
    };
  }, []);

  useEffect(() => {
    if (phase === 'typing') {
      let currentIndex = 0;
      const typingInterval = setInterval(() => {
        if (currentIndex <= targetText.length) {
          setText(targetText.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(typingInterval);
          setPhase('done');
        }
      }, 150);
      return () => clearInterval(typingInterval);
    }
  }, [phase]);

  return (
    <div className="h-24 md:h-32 flex items-center justify-center mb-2">
      <AnimatePresence mode="wait">
        {phase === 'logo' && (
          <motion.div
            key="logo"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
            transition={{ duration: 0.4 }}
            className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-navy-900 flex items-center justify-center shadow-float"
          >
            <Bot className="w-8 h-8 md:w-10 md:h-10 text-white" />
          </motion.div>
        )}

        {phase === 'dots' && (
          <motion.div
            key="dots"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
            transition={{ duration: 0.3 }}
            className="bg-white border border-border shadow-sm rounded-2xl px-6 py-4 flex gap-2 items-center"
          >
            <motion.div className="w-3 h-3 bg-navy-300 rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut", delay: 0 }} />
            <motion.div className="w-3 h-3 bg-navy-300 rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut", delay: 0.15 }} />
            <motion.div className="w-3 h-3 bg-navy-300 rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut", delay: 0.3 }} />
          </motion.div>
        )}

        {(phase === 'typing' || phase === 'done') && (
          <motion.h1
            key="typing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tighter text-navy-900 flex items-center"
          >
            <span className="text-cobalt-600">{text}</span>
            <motion.span 
              className="inline-block w-2 md:w-4 h-12 md:h-20 bg-cobalt-600 ml-2 md:ml-4 rounded-full"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
            />
          </motion.h1>
        )}
      </AnimatePresence>
    </div>
  );
};

const Signup = () => {
  const navigate = useNavigate();
  const { signup, sendSignupOtp, verifySignupOtp } = useAuth();
  
  // Stepped Form State: 1 = Details, 2 = OTP, 3 = Passwords
  const [step, setStep] = useState(1);
  
  // Form State
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  
  // UI State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);

  // OTP State
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(0);
  
  // Modal State
  const [modalContent, setModalContent] = useState(null);

  // --- Validation Logic ---
  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  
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

  // --- Handlers ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
  };

  // Step 1: Submit Details & Trigger OTP
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setTouched({ name: true, email: true });
    
    if (!formData.name || !validateEmail(formData.email)) {
      setError('Please enter a valid name and email address.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await sendSignupOtp(formData.email, formData.name);
      if (res.success) {
        setStep(2);
        setCountdown(60);
        if (res.data?.otp) {
          setOtp(String(res.data.otp).split(''));
        }
      } else {
        setError(res.error || 'Failed to send OTP. Please check your email and try again.');
      }
    } catch {
      setError('Failed to send verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const enteredOtp = otp.join('');
    if (enteredOtp.length !== 6) {
      setError('Please enter the full 6-digit code.');
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      const res = await verifySignupOtp(formData.email, enteredOtp);
      if (res.success) {
        setStep(3);
      } else {
        setError(res.error || 'Invalid or expired OTP code.');
      }
    } catch {
      setError('Failed to verify OTP code.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Final Registration
  const handleFinalRegister = async (e) => {
    e.preventDefault();
    setTouched({ password: true, confirmPassword: true });
    
    if (formData.password.length < 8 || formData.password !== formData.confirmPassword) {
      setError('Please ensure passwords match and are at least 8 characters.');
      return;
    }
    if (!acceptedTerms) {
      setError('You must accept the terms and privacy policy.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await signup({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      
      if (result.success) {
        navigate('/chat?mode=session');
      } else {
        setError(result.error || 'Registration failed.');
        setStep(1); // Send them back to start if email conflict
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- OTP Logic ---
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

  const getStrengthColor = () => {
    if (passwordStrength <= 1) return 'bg-red-500';
    if (passwordStrength === 2) return 'bg-yellow-500';
    if (passwordStrength === 3) return 'bg-green-400';
    return 'bg-green-600';
  };
  
  const getStrengthText = () => {
    if (passwordStrength <= 1) return 'Weak';
    if (passwordStrength === 2) return 'Medium';
    if (passwordStrength === 3) return 'Good';
    if (passwordStrength === 4) return 'Strong';
    return '';
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex font-sans relative overflow-hidden">
      
      {/* Background Layer */}
      <div className="absolute inset-0 bg-warm-aura pointer-events-none z-0" />
      <div className="absolute inset-0 bg-matrix opacity-40 pointer-events-none z-0" />

      {/* --- Left Side (Branding - Desktop Only) --- */}
      <div className="hidden lg:flex w-1/2 relative z-10 flex-col items-center justify-center p-12 bg-white/40 backdrop-blur-sm border-r border-border">
        <div className="w-full max-w-md">
          
          {/* Animated Logo */}
          <div className="mb-8">
            <AnimatedLeftTitle />
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-navy-900 tracking-tight leading-tight mb-4">
              Join the unified AI workspace.
            </h2>
            <p className="text-lg text-navy-500 mb-8 leading-relaxed">
              Create an account to sync your chats, preferences, and AI contexts across all your devices securely.
            </p>
            
            <div className="space-y-4 inline-block text-left">
              {[
                { text: 'Cloud sync via MongoDB Atlas', icon: ShieldCheck },
                { text: 'Secure JWT Authentication', icon: Lock },
                { text: 'Access to premium AI models', icon: Sparkles }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-white border border-border flex items-center justify-center shadow-sm">
                    <item.icon className="w-3.5 h-3.5 text-cobalt-600" />
                  </div>
                  <span className="text-navy-700 font-medium">{item.text}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-8 text-sm text-navy-400">
          © 2026 FuncLexa Platform. All rights reserved.
        </div>
      </div>

      {/* --- Right Side (Multi-Step Form Area) --- */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 md:p-12 relative z-10 min-h-screen">
        
        <div className="w-full max-w-[440px]">
          
          {/* Mobile Logo (Only visible on mobile) */}
          <div className="lg:hidden flex flex-col items-center mb-10">
             <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-navy-900 rounded-xl flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
            </Link>
            <h2 className="text-2xl font-bold text-navy-900">Create an account</h2>
          </div>

          {/* Desktop Header */}
          <div className="hidden lg:block mb-10">
            <h2 className="text-3xl font-extrabold text-navy-900 tracking-tight mb-2">Create an account</h2>
            <p className="text-navy-500 font-medium">Step {step} of 3</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 animate-fade-in">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700 font-medium">{error}</p>
            </div>
          )}

          {/* Multi-step Content */}
          <AnimatePresence mode="wait">
            
            {/* STEP 1: Name & Email */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white p-8 rounded-3xl border border-border shadow-float"
              >
                <form onSubmit={handleSendOtp} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-navy-900">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        onBlur={() => handleBlur('name')}
                        placeholder="John Doe"
                        className={`w-full pl-11 pr-4 py-3.5 bg-ivory-50 border rounded-xl text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 transition-all text-sm font-medium
                          ${touched.name && !formData.name ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-border focus:border-cobalt-500 focus:ring-cobalt-100'}`}
                      />
                    </div>
                    {touched.name && !formData.name && <p className="text-xs text-red-500 font-medium mt-1">Name is required</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-navy-900">Email address</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={() => handleBlur('email')}
                        placeholder="you@example.com"
                        className={`w-full pl-11 pr-4 py-3.5 bg-ivory-50 border rounded-xl text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 transition-all text-sm font-medium
                          ${touched.email && !validateEmail(formData.email) ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-border focus:border-cobalt-500 focus:ring-cobalt-100'}`}
                      />
                    </div>
                    {touched.email && !validateEmail(formData.email) && <p className="text-xs text-red-500 font-medium mt-1">Please enter a valid email address</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-2 py-4 bg-navy-900 hover:bg-navy-800 text-white font-bold text-[15px] rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group"
                  >
                    {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (
                      <>Send OTP <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                    )}
                  </button>
                </form>
              </motion.div>
            )}

            {/* STEP 2: OTP Verification */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white p-8 rounded-3xl border border-border shadow-float text-center"
              >
                <div className="w-16 h-16 bg-cobalt-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Mail className="w-8 h-8 text-cobalt-600" />
                </div>
                
                <h3 className="text-2xl font-bold text-navy-900 mb-2">Check your email</h3>
                <p className="text-navy-500 text-sm mb-8">
                  We sent a code to <span className="font-bold text-navy-900">{formData.email}</span>
                </p>

                <form onSubmit={handleVerifyOtp}>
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
                    {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Verify Code'}
                  </button>
                </form>

                <div className="text-sm font-medium">
                  <p className="text-navy-500">
                    Didn't receive it?{' '}
                    {countdown > 0 ? (
                      <span className="text-navy-400">Resend in {countdown}s</span>
                    ) : (
                      <button 
                        type="button" 
                        onClick={() => handleSendOtp()} 
                        disabled={isLoading}
                        className="font-bold text-cobalt-600 hover:underline disabled:opacity-50"
                      >
                        Resend
                      </button>
                    )}
                  </p>
                  <button onClick={() => setStep(1)} className="text-navy-400 hover:text-navy-900 mt-4 flex items-center justify-center gap-1 w-full">
                    <ArrowLeft className="w-3.5 h-3.5" /> Change details
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: Passwords */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white p-8 rounded-3xl border border-border shadow-float"
              >
                <form onSubmit={handleFinalRegister} className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-navy-900">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create a strong password"
                        className={`w-full pl-11 pr-11 py-3.5 bg-ivory-50 border rounded-xl text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 transition-all text-sm font-medium
                          ${touched.password && formData.password.length < 8 ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-border focus:border-cobalt-500 focus:ring-cobalt-100'}`}
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-700">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    
                    {formData.password && (
                      <div className="mt-2 space-y-1.5 animate-fade-in">
                        <div className="flex gap-1.5 h-1.5">
                          {[1, 2, 3, 4].map((level) => (
                            <div key={level} className={`flex-1 rounded-full transition-all duration-300 ${passwordStrength >= level ? getStrengthColor() : 'bg-ivory-300'}`} />
                          ))}
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-navy-500 font-medium">Min 8 chars, 1 uppercase, 1 number.</span>
                          <span className={`font-bold ${passwordStrength >= 3 ? 'text-green-600' : 'text-navy-900'}`}>{getStrengthText()}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-navy-900">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        onBlur={() => handleBlur('confirmPassword')}
                        placeholder="Confirm your password"
                        className={`w-full pl-11 pr-11 py-3.5 bg-ivory-50 border rounded-xl text-navy-900 placeholder:text-navy-300 focus:outline-none focus:ring-2 transition-all text-sm font-medium
                          ${touched.confirmPassword && formData.password !== formData.confirmPassword ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : 'border-border focus:border-cobalt-500 focus:ring-cobalt-100'}`}
                      />
                      <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-700">
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {touched.confirmPassword && formData.password !== formData.confirmPassword && <p className="text-xs text-red-500 font-medium mt-1">Passwords do not match</p>}
                  </div>

                  <div className="flex items-start gap-3 pt-2">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-border text-cobalt-600 focus:ring-cobalt-500 cursor-pointer"
                    />
                    <label htmlFor="terms" className="text-sm text-navy-500 leading-tight cursor-pointer">
                      I agree to the{' '}
                      <button type="button" onClick={() => setModalContent('terms')} className="text-cobalt-600 hover:underline font-bold">Terms</button>
                      {' '}and{' '}
                      <button type="button" onClick={() => setModalContent('privacy')} className="text-cobalt-600 hover:underline font-bold">Privacy Policy</button>.
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-4 py-4 bg-navy-900 hover:bg-navy-800 text-white font-bold text-[15px] rounded-xl transition-all shadow-float flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group"
                  >
                    {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (
                      <>Create Account <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                    )}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Links */}
          <div className="mt-8 text-center space-y-4">
            <p className="text-sm text-navy-500 font-medium">
              Already have an account? <Link to="/login" className="font-bold text-cobalt-600 hover:underline">Sign in</Link>
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-navy-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Secure connection · HTTPS</span>
            </div>
          </div>

        </div>
      </div>

      {/* --- MODAL FOR TERMS & PRIVACY --- */}
      <AnimatePresence>
        {modalContent && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-900/40 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-float max-w-lg w-full overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="p-6 border-b border-border flex justify-between items-center bg-ivory-50">
                <h3 className="text-xl font-bold text-navy-900 capitalize">{modalContent} Policy</h3>
                <button onClick={() => setModalContent(null)} className="p-2 hover:bg-navy-100 rounded-lg transition-colors">
                  <X className="w-5 h-5 text-navy-500" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto text-sm text-navy-600 space-y-4 font-medium">
                <p><strong>Last updated:</strong> October 2026</p>
                <p>This is a placeholder for your actual {modalContent} policy. By using LexaChat, you agree to the terms outlined in this document regarding data storage, AI processing, and user conduct.</p>
                <h4 className="font-bold text-navy-900 mt-4">1. Data Handling</h4>
                <p>In Session Cloud Mode, your conversation data is synchronized with MongoDB Atlas. In Local Mode, data remains in your browser's IndexedDB and is not transmitted to our servers.</p>
                <h4 className="font-bold text-navy-900 mt-4">2. AI Processing</h4>
                <p>Prompts submitted to LexaChat are processed by third-party AI providers (e.g., Groq). Do not submit sensitive personal information, passwords, or financial data.</p>
                <h4 className="font-bold text-navy-900 mt-4">3. Account Security</h4>
                <p>You are responsible for maintaining the confidentiality of your login credentials and OTP verification codes.</p>
              </div>

              <div className="p-6 border-t border-border bg-ivory-50 flex justify-end gap-3">
                <button 
                  onClick={() => setModalContent(null)} 
                  className="px-5 py-2.5 rounded-xl border border-border text-navy-700 font-medium hover:bg-white transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => { setAcceptedTerms(true); setModalContent(null); }} 
                  className="px-5 py-2.5 rounded-xl bg-navy-900 text-white font-medium hover:bg-navy-800 transition-colors"
                >
                  I Agree
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Signup;
