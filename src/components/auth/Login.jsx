import React, { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Sparkles,
  Bot,
  AlertCircle,
  ArrowRight
} from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [glowPosition, setGlowPosition] = useState({ x: 0, y: 0 });

  const particles = useMemo(
    () =>
      [...Array(20)].map(() => ({
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 5}s`,
        animationDuration: `${3 + Math.random() * 5}s`
      })),
    []
  );

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setGlowPosition({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        navigate('/chat?mode=session');
      } else {
        setError(result.error || 'Login failed. Please try again.');
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setFormData({
      email: 'demo@lexachat.com',
      password: 'Demo123'
    });
  };

  return (
    <div className="min-h-screen bg-primary-bg flex items-center justify-center p-3 sm:p-4 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-16 left-3 sm:left-10 w-56 h-56 sm:w-96 sm:h-96 bg-electric-cyan/20 rounded-full blur-[96px] sm:blur-[128px] animate-pulse-slow" />
          <div className="absolute bottom-12 right-2 sm:right-10 w-64 h-64 sm:w-[500px] sm:h-[500px] bg-neon-purple/20 rounded-full blur-[96px] sm:blur-[128px] animate-pulse-slow delay-1000" />
        </div>

        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />

        <div className="absolute inset-0">
          {particles.map((particle, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-electric-cyan/30 rounded-full animate-float"
              style={particle}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-6 sm:mb-8 animate-fade-up">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-purple p-0.5">
              <div className="w-full h-full rounded-xl bg-primary-bg flex items-center justify-center">
                <Bot className="w-6 h-6 sm:w-7 sm:h-7 text-electric-cyan group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-electric-cyan to-neon-purple bg-clip-text text-transparent">
              LexaChat
            </span>
          </Link>
        </div>

        <div className="relative group" onMouseMove={handleMouseMove}>
          <div
            className="absolute -inset-0.5 bg-gradient-to-r from-electric-cyan to-neon-purple rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"
            style={{
              background: `radial-gradient(circle at ${glowPosition.x}% ${glowPosition.y}%, rgba(0,229,255,0.3), rgba(139,92,246,0.3))`
            }}
          />

          <div className="relative bg-secondary-bg/90 backdrop-blur-xl rounded-2xl border border-gray-800 p-4 sm:p-8">
            <div className="text-center mb-6 sm:mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 border border-electric-cyan/30 mb-4">
                <LogIn className="w-4 h-4 text-electric-cyan" />
                <span className="text-sm text-gray-300">Welcome Back</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Login to LexaChat</h2>
              <p className="text-gray-400">Access your cloud-synced conversations</p>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 animate-fade-in">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">Email Address</label>
                <div className="relative group/input">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within/input:text-electric-cyan transition-colors duration-300" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="you@example.com"
                    className="w-full bg-card-bg/50 border border-gray-800 rounded-xl pl-12 pr-4 py-3.5 sm:py-4 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-electric-cyan/50 focus:ring-2 focus:ring-electric-cyan/20 transition-all duration-300"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">Password</label>
                <div className="relative group/input">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within/input:text-electric-cyan transition-colors duration-300" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="********"
                    className="w-full bg-card-bg/50 border border-gray-800 rounded-xl pl-12 pr-12 py-3.5 sm:py-4 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-electric-cyan/50 focus:ring-2 focus:ring-electric-cyan/20 transition-all duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-2">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-700 bg-card-bg text-electric-cyan focus:ring-electric-cyan/20 focus:ring-offset-0"
                  />
                  <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-sm text-electric-cyan hover:text-neon-purple transition-colors text-left">
                  Forgot password?
                </Link>
              </div>

              <button type="submit" disabled={isLoading} className="w-full relative group/btn overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-electric-cyan to-neon-purple rounded-xl opacity-100 group-hover/btn:opacity-90 transition-opacity" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />

                <div className="relative px-6 py-3.5 sm:py-4 flex items-center justify-center gap-2">
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span className="text-white font-semibold">Logging in...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-5 h-5 text-white" />
                      <span className="text-white font-semibold">Login</span>
                      <ArrowRight className="w-5 h-5 text-white group-hover/btn:translate-x-1 transition-transform" />
                    </>
                  )}
                </div>
              </button>
            </form>

            <div className="mt-6">
              <button
                onClick={fillDemoCredentials}
                className="w-full px-4 py-3 rounded-xl bg-card-bg/50 border border-gray-800 text-gray-400 hover:text-electric-cyan hover:border-electric-cyan/30 transition-all duration-300 flex items-center justify-center gap-2 group/demo"
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-sm">Use Demo Credentials</span>
              </button>
            </div>

            <div className="mt-6 text-center">
              <p className="text-gray-400">
                Don't have an account?{' '}
                <Link to="/signup" className="text-electric-cyan hover:text-neon-purple font-medium transition-colors relative group/link">
                  Sign up
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-electric-cyan to-neon-purple group-hover/link:w-full transition-all duration-300" />
                </Link>
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-800 text-center">
              <Link to="/chat?mode=local" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
                Continue in Local Mode {'->'}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-6 sm:mt-8 grid grid-cols-3 gap-2 sm:gap-4 text-center animate-fade-up px-1">
          <div className="text-xs text-gray-500">
            <div className="w-1 h-1 bg-neon-green rounded-full mx-auto mb-2" />
            Secure Login
          </div>
          <div className="text-xs text-gray-500">
            <div className="w-1 h-1 bg-electric-cyan rounded-full mx-auto mb-2" />
            Cloud Sync
          </div>
          <div className="text-xs text-gray-500">
            <div className="w-1 h-1 bg-neon-purple rounded-full mx-auto mb-2" />
            24/7 Access
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
