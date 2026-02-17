import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import apiService from '../../services/apiService';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  UserPlus,
  Sparkles,
  Bot,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Shield
} from 'lucide-react';

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpVerifyLoading, setOtpVerifyLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpDebugValue, setOtpDebugValue] = useState('');
  const [otpForEmail, setOtpForEmail] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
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

  useEffect(() => {
    let strength = 0;
    const password = formData.password;

    if (password.length >= 6) strength += 1;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;

    setPasswordStrength(strength);
  }, [formData.password]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setGlowPosition({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    if (error) setError('');

    if (name === 'email' && value.trim().toLowerCase() !== otpForEmail) {
      setOtpSent(false);
      setOtpVerified(false);
      setOtpValue('');
      setOtpError('');
      setOtpMessage('');
      setOtpDebugValue('');
    }
  };

  const getApiError = (apiError, fallback) => {
    const data = apiError?.response?.data;
    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message;
    }
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      return data.errors[0]?.msg || fallback;
    }
    return fallback;
  };

  const handleSendOtp = async () => {
    const email = formData.email.trim().toLowerCase();
    if (!email) {
      setOtpError('Please enter your email first.');
      return;
    }

    setOtpLoading(true);
    setOtpError('');
    setOtpMessage('');
    setOtpDebugValue('');
    setOtpVerified(false);

    try {
      const response = await apiService.post('/auth/send-signup-otp', {
        email,
        name: formData.name
      });
      setOtpSent(true);
      setOtpForEmail(email);
      setOtpMessage(response.data?.message || 'OTP sent to your email.');
      setOtpDebugValue(response.data?.data?.otp || '');
    } catch (apiError) {
      setOtpError(getApiError(apiError, 'Failed to send OTP.'));
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const email = formData.email.trim().toLowerCase();
    const otp = otpValue.trim();

    if (!email) {
      setOtpError('Please enter your email first.');
      return;
    }
    if (otp.length !== 6) {
      setOtpError('Please enter the 6-digit OTP.');
      return;
    }

    setOtpVerifyLoading(true);
    setOtpError('');
    setOtpMessage('');

    try {
      const response = await apiService.post('/auth/verify-signup-otp', {
        email,
        otp
      });
      setOtpVerified(true);
      setOtpForEmail(email);
      setOtpMessage(
        response.data?.message || 'Email verified with OTP. You can now create your account.'
      );
    } catch (apiError) {
      setOtpVerified(false);
      setOtpError(getApiError(apiError, 'Failed to verify OTP.'));
    } finally {
      setOtpVerifyLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6 || !/[A-Z]/.test(formData.password) || !/[0-9]/.test(formData.password)) {
      setError('Password must be at least 6 characters and include one uppercase letter and one number');
      return;
    }

    if (!acceptedTerms) {
      setError('Please accept the terms and conditions');
      return;
    }

    if (!otpVerified || formData.email.trim().toLowerCase() !== otpForEmail) {
      setError('Please verify your email with OTP before creating an account.');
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
        const message = result.message || 'Signup successful. Please verify your email before logging in.';
        navigate('/login', {
          state: {
            verificationMessage: message,
            verifyUrl: result.verifyUrl || ''
          }
        });
      } else {
        setError(result.error || 'Signup failed. Please try again.');
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 2) return 'bg-red-500';
    if (passwordStrength <= 3) return 'bg-yellow-500';
    if (passwordStrength <= 4) return 'bg-electric-cyan';
    return 'bg-neon-green';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 2) return 'Weak';
    if (passwordStrength <= 3) return 'Fair';
    if (passwordStrength <= 4) return 'Good';
    return 'Strong';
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
            <div key={i} className="absolute w-1 h-1 bg-electric-cyan/30 rounded-full animate-float" style={particle} />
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
                <UserPlus className="w-4 h-4 text-electric-cyan" />
                <span className="text-sm text-gray-300">Join the Future</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">Create Account</h2>
              <p className="text-gray-400 text-sm sm:text-base">Password requires 6+ chars, 1 uppercase, 1 number</p>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 animate-fade-in">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">Full Name</label>
                <div className="relative group/input">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within/input:text-electric-cyan transition-colors duration-300" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                    className="w-full bg-card-bg/50 border border-gray-800 rounded-xl pl-12 pr-4 py-3.5 sm:py-4 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-electric-cyan/50 focus:ring-2 focus:ring-electric-cyan/20 transition-all duration-300"
                  />
                </div>
              </div>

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
                <div className="rounded-xl border border-gray-800 bg-card-bg/40 p-3 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-gray-400">Verify this email before signup</p>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={otpLoading}
                      className="text-xs text-electric-cyan hover:text-neon-purple transition-colors disabled:opacity-60"
                    >
                      {otpLoading ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={otpValue}
                      onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter 6-digit OTP"
                      className="flex-1 bg-card-bg/50 border border-gray-800 rounded-xl px-4 py-2.5 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-electric-cyan/50 focus:ring-2 focus:ring-electric-cyan/20 transition-all duration-300"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={otpVerifyLoading || !otpSent}
                      className="px-3 py-2.5 rounded-xl border border-electric-cyan/40 text-electric-cyan hover:text-neon-purple hover:border-neon-purple/50 transition-colors disabled:opacity-60"
                    >
                      {otpVerifyLoading ? 'Verifying...' : 'Verify'}
                    </button>
                  </div>
                  {otpError && <p className="text-xs text-red-400">{otpError}</p>}
                  {otpMessage && (
                    <p className={`text-xs ${otpVerified ? 'text-neon-green' : 'text-electric-cyan'}`}>
                      {otpMessage}
                    </p>
                  )}
                  {otpDebugValue && (
                    <p className="text-xs text-electric-cyan">
                      Dev OTP: <span className="font-mono">{otpDebugValue}</span>
                    </p>
                  )}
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
                    placeholder="Create a strong password"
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

                {formData.password && (
                  <div className="mt-2 space-y-2 animate-fade-in">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div className={`h-full ${getPasswordStrengthColor()} transition-all duration-300`} style={{ width: `${(passwordStrength / 5) * 100}%` }} />
                      </div>
                      <span
                        className={`text-xs font-medium ${
                          passwordStrength <= 2
                            ? 'text-red-400'
                            : passwordStrength <= 3
                              ? 'text-yellow-400'
                              : passwordStrength <= 4
                                ? 'text-electric-cyan'
                                : 'text-neon-green'
                        }`}
                      >
                        {getPasswordStrengthText()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        {formData.password.length >= 6 ? <CheckCircle className="w-3 h-3 text-neon-green" /> : <div className="w-3 h-3 rounded-full border border-gray-600" />}
                        <span className="text-gray-400">6+ characters</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {/[A-Z]/.test(formData.password) ? <CheckCircle className="w-3 h-3 text-neon-green" /> : <div className="w-3 h-3 rounded-full border border-gray-600" />}
                        <span className="text-gray-400">Uppercase letter</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {/[0-9]/.test(formData.password) ? <CheckCircle className="w-3 h-3 text-neon-green" /> : <div className="w-3 h-3 rounded-full border border-gray-600" />}
                        <span className="text-gray-400">Number</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {/[^A-Za-z0-9]/.test(formData.password) ? <CheckCircle className="w-3 h-3 text-neon-green" /> : <div className="w-3 h-3 rounded-full border border-gray-600" />}
                        <span className="text-gray-400">Special character</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">Confirm Password</label>
                <div className="relative group/input">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within/input:text-electric-cyan transition-colors duration-300" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    placeholder="Confirm your password"
                    className="w-full bg-card-bg/50 border border-gray-800 rounded-xl pl-12 pr-12 py-3.5 sm:py-4 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-electric-cyan/50 focus:ring-2 focus:ring-electric-cyan/20 transition-all duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                {formData.confirmPassword && (
                  <div className="flex items-center gap-2 mt-1">
                    {formData.password === formData.confirmPassword ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-neon-green" />
                        <span className="text-xs text-neon-green">Passwords match</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-red-400" />
                        <span className="text-xs text-red-400">Passwords do not match</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="w-4 h-4 mt-1 rounded border-gray-700 bg-card-bg text-electric-cyan focus:ring-electric-cyan/20 focus:ring-offset-0"
                />
                <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">
                  I agree to the{' '}
                  <button type="button" className="text-electric-cyan hover:text-neon-purple">Terms of Service</button>{' '}
                  and{' '}
                  <button type="button" className="text-electric-cyan hover:text-neon-purple">Privacy Policy</button>
                </span>
              </label>

              <button type="submit" disabled={isLoading} className="w-full relative group/btn overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-electric-cyan to-neon-purple rounded-xl opacity-100 group-hover/btn:opacity-90 transition-opacity" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />

                <div className="relative px-6 py-3.5 sm:py-4 flex items-center justify-center gap-2">
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span className="text-white font-semibold">Creating account...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5 text-white" />
                      <span className="text-white font-semibold">Create Account</span>
                      <ArrowRight className="w-5 h-5 text-white group-hover/btn:translate-x-1 transition-transform" />
                    </>
                  )}
                </div>
              </button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
              <Shield className="w-4 h-4 text-neon-green" />
              <span>Your data is encrypted and secure</span>
            </div>

            <div className="mt-6 text-center">
              <p className="text-gray-400">
                Already have an account?{' '}
                <Link to="/login" className="text-electric-cyan hover:text-neon-purple font-medium transition-colors relative group/link">
                  Log in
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
            Free Account
          </div>
          <div className="text-xs text-gray-500">
            <div className="w-1 h-1 bg-electric-cyan rounded-full mx-auto mb-2" />
            Cloud Storage
          </div>
          <div className="text-xs text-gray-500">
            <div className="w-1 h-1 bg-neon-purple rounded-full mx-auto mb-2" />
            Cross-device
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
