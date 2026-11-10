import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bot, Mail, Lock, ArrowRight, ArrowLeft, 
  Eye, EyeOff, ShieldCheck, AlertCircle, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

// --- Animated Header Component (Reused from Signup/Landing) ---
const AnimatedLeftTitle = () => {
  const [phase, setPhase] = useState('logo');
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

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        // If remember me is checked, you could set a longer expiry token in your auth logic
        navigate('/chat?mode=session');
      } else {
        setError(result.error || 'Invalid email or password.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setFormData({
      email: 'demo@lexachat.com',
      password: 'Demo1234!'
    });
    setError('');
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
              Welcome back to LexaChat.
            </h2>
            <p className="text-lg text-navy-500 mb-8 leading-relaxed">
              Sign in to access your saved conversations, account preferences, and chat history across your devices.
            </p>
            
            <div className="space-y-4 inline-block text-left">
              {[
                { text: 'Access your conversations across devices', icon: ShieldCheck },
                { text: 'Secure account authentication', icon: Lock },
                { text: 'AI-powered conversations', icon: Sparkles }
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
          © 2026 LexaChat. All rights reserved.
        </div>
      </div>

      {/* --- Right Side (Login Form) --- */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 md:p-12 relative z-10 min-h-screen">
        
        <div className="w-full max-w-[440px]">
          
          {/* Mobile Logo Header */}
          <div className="lg:hidden flex flex-col items-center mb-10">
             <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-navy-900 rounded-xl flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
            </Link>
            <h2 className="text-2xl font-bold text-navy-900">Sign in</h2>
          </div>

          {/* Desktop Header */}
          <div className="hidden lg:block mb-10">
            <h2 className="text-3xl font-extrabold text-navy-900 tracking-tight mb-2">Sign in</h2>
            <p className="text-navy-500 font-medium">Continue to your LexaChat account.</p>
          </div>

          {/* Login Card */}
          <div className="bg-white p-8 rounded-3xl border border-border shadow-float">
            
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 animate-fade-in">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-navy-900">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full pl-11 pr-4 py-3.5 bg-ivory-50 border border-border rounded-xl text-navy-900 placeholder:text-navy-300 focus:outline-none focus:border-cobalt-500 focus:ring-2 focus:ring-cobalt-100 transition-all text-sm font-medium"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-navy-900">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-11 py-3.5 bg-ivory-50 border border-border rounded-xl text-navy-900 placeholder:text-navy-300 focus:outline-none focus:border-cobalt-500 focus:ring-2 focus:ring-cobalt-100 transition-all text-sm font-medium"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)} 
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-700 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Options */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-border text-cobalt-600 focus:ring-cobalt-500 cursor-pointer"
                  />
                  <span className="text-sm text-navy-600 font-medium group-hover:text-navy-900 transition-colors">Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-sm font-bold text-cobalt-600 hover:underline">
                  Forgot password?
                </Link>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-6 py-4 bg-navy-900 hover:bg-navy-800 text-white font-bold text-[15px] rounded-xl transition-all shadow-float flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            {/* Demo Credentials (Optional but helpful for reviewers) */}
            <div className="mt-6">
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="w-full py-2.5 rounded-xl bg-ivory-100 border border-border text-navy-600 text-sm font-bold hover:bg-ivory-200 transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-cobalt-600" />
                Try Demo Account
              </button>
            </div>

            {/* Sign Up Link */}
            <div className="mt-8 pt-6 border-t border-border text-center">
              <p className="text-sm text-navy-500 font-medium">
                New to LexaChat? <Link to="/signup" className="font-bold text-cobalt-600 hover:underline">Create an account</Link>
              </p>
            </div>
            
            <div className="mt-4 text-center">
              <Link to="/chat?mode=local" className="text-xs font-medium text-navy-400 hover:text-navy-900 transition-colors">
                Continue with Local Mode →
              </Link>
            </div>

          </div>

          {/* Security Footer */}
          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-navy-400 font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>Secure connection · HTTPS</span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
