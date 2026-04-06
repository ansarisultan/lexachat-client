import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Sparkles,
  Zap,
  Shield,
  Globe,
  Lock,
  Cpu,
  ArrowRight
} from 'lucide-react';

const Hero = () => {
  const navigate = useNavigate();
  const { isAuthenticated, hasStoredToken } = useAuth();
  const [glitchText, setGlitchText] = useState('');
  const fullText = 'Experience the Future of Conversation';
  const canOpenSession = isAuthenticated || hasStoredToken;

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i <= fullText.length) {
        setGlitchText(fullText.slice(0, i));
        i += 1;
      } else {
        clearInterval(interval);
      }
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const handleLocalMode = () => {
    navigate('/chat?mode=local');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleSignup = () => {
    navigate('/signup');
  };

  const handleOpenLexaChat = () => {
    navigate('/chat?mode=session');
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-16 overflow-hidden">
      <div className="max-w-7xl mx-auto text-center relative z-10 w-full">
        <div className="welcome-frame inline-block mb-5 sm:mb-6">
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-tight px-4 sm:px-6 md:px-8 py-2.5 sm:py-3.5">
            <span className="bg-gradient-to-r from-electric-cyan via-neon-purple to-electric-cyan bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift">
              LexaChat
            </span>
          </h1>
        </div>

        <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 border border-electric-cyan/30 backdrop-blur-sm mb-5 animate-float">
          <Cpu className="w-4 h-4 text-electric-cyan animate-pulse" />
          <span className="text-sm text-gray-300">Powered by FuncLexa</span>
          <Sparkles className="w-4 h-4 text-neon-purple animate-pulse" />
        </div>

        <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-5 sm:mb-6 leading-tight">
          <span className="text-white relative">
            {glitchText}
            <span className="absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 w-1.5 sm:w-2 h-6 sm:h-8 bg-electric-cyan animate-pulse hidden sm:block" />
          </span>
        </h2>

        <p className="text-base sm:text-xl md:text-2xl text-gray-400 mb-8 max-w-3xl mx-auto px-2">
          Unleash the power of next-generation AI with <span className="text-electric-cyan font-semibold">local privacy</span> or <span className="text-neon-purple font-semibold">cloud sync</span>.
          {' '}Your intelligent companion for the digital age.
        </p>

        <div className="inline-flex items-center justify-center gap-2 sm:gap-3 mb-8 px-4 sm:px-6 py-3 rounded-2xl bg-gradient-to-r from-electric-cyan/15 via-neon-purple/15 to-neon-green/10 border border-electric-cyan/40 shadow-[0_0_35px_rgba(0,229,255,0.2)] backdrop-blur-md">
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-electric-cyan animate-pulse" />
          <p className="text-sm sm:text-base md:text-lg font-semibold text-white tracking-wide">
            Free AI coding assistant (no login required)
          </p>
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-neon-purple animate-pulse" />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10 sm:mb-12">
          <button
            onClick={handleLocalMode}
            className="group relative px-5 sm:px-8 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-electric-cyan to-neon-purple text-white font-semibold text-base sm:text-lg overflow-hidden transition-all duration-300 hover:shadow-[0_0_40px_rgba(0,229,255,0.5)] hover:scale-105 active:scale-95 w-full sm:w-auto"
          >
            <span className="relative z-10 flex items-center gap-2">
              <Zap className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              Try Local Mode
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-electric-cyan/0 via-white/20 to-electric-cyan/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
          </button>

          <div className="flex gap-3 w-full sm:w-auto">
            {canOpenSession ? (
              <button
                onClick={handleOpenLexaChat}
                className="flex-1 min-w-0 px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl bg-card-bg/50 backdrop-blur-sm border border-electric-cyan/40 text-electric-cyan font-semibold text-base sm:text-lg hover:border-electric-cyan/70 transition-all duration-300 hover:scale-105 active:scale-95 group"
              >
                <span className="flex items-center justify-center gap-2">
                  <Lock className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Open LexaChat
                </span>
              </button>
            ) : (
              <>
                <button
                  onClick={handleLogin}
                  className="flex-1 min-w-0 px-4 sm:px-8 py-3.5 sm:py-4 rounded-2xl bg-card-bg/50 backdrop-blur-sm border border-gray-800 text-gray-300 font-semibold text-base sm:text-lg hover:border-electric-cyan/50 hover:text-electric-cyan transition-all duration-300 hover:scale-105 active:scale-95 group"
                >
                  <span className="flex items-center justify-center gap-2">
                    <Lock className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    Login
                  </span>
                </button>

                <button
                  onClick={handleSignup}
                  className="flex-1 min-w-0 px-4 sm:px-8 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-neon-purple/20 to-neon-purple/5 backdrop-blur-sm border border-neon-purple/30 text-neon-purple font-semibold text-base sm:text-lg hover:shadow-[0_0_30px_rgba(139,92,246,0.3)] transition-all duration-300 hover:scale-105 active:scale-95 group"
                >
                  <span className="flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                    Sign Up
                  </span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-neon-green" />
            <span>Enterprise Security</span>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-electric-cyan" />
            <span>Global Infrastructure</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-neon-purple" />
            <span>99.9% Uptime</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-primary-bg to-transparent" />
    </section>
  );
};

export default Hero;
