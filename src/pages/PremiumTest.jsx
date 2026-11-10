import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PremiumNavbar from '../components/premium/PremiumNavbar';
import AnimatedHeroTitle from '../components/premium/AnimatedHeroTitle';
import ProductShowcase from '../components/premium/ProductShowcase';
import WindowsSection from '../components/premium/WindowsSection';
import PremiumUseCases from '../components/premium/PremiumUseCases';
import PremiumArchitecture from '../components/premium/PremiumArchitecture';
import PremiumFeatures from '../components/premium/PremiumFeatures';
import PremiumSecurity from '../components/premium/PremiumSecurity';
import PremiumFooter from '../components/premium/PremiumFooter';

// Custom Microsoft Store Icon (SVG)
const MicrosoftIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 23 23" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M0 0h11v11H0V0zm12 0h11v11H12V0zM0 12h11v11H0V12zm12 0h11v11H12V12z" />
  </svg>
);

const PremiumTest = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#FAF9F6] overflow-x-hidden font-sans selection:bg-cobalt-600/20 selection:text-cobalt-700">
      <PremiumNavbar />
      
      <main>
        {/* 01 - Hero Section */}
        <section id="hero" className="relative pt-28 sm:pt-32 pb-10 bg-[#FAF9F6]">
          <div className="absolute inset-0 bg-warm-aura pointer-events-none" />
          <div className="absolute inset-0 bg-matrix pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center flex flex-col items-center">
            
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-border shadow-sm mb-6 animate-fade-in">
              <span className="flex h-2 w-2 rounded-full bg-cobalt-600 animate-pulse"></span>
              <span className="text-xs font-medium text-navy-700 uppercase tracking-wide">Introducing FuncLexa Platform</span>
            </div>

            {/* === ANIMATION GOES HERE === */}
            <AnimatedHeroTitle />

            {/* Subheading */}
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold text-navy-900 tracking-tight mt-2 mb-6 animate-fade-in" style={{ animationDelay: '100ms' }}>
              Your AI conversations. Your way.
            </h2>

            <p className="text-base sm:text-lg md:text-xl text-navy-500 max-w-2xl mx-auto mb-10 animate-fade-in leading-relaxed" style={{ animationDelay: '200ms' }}>
              Experience intelligent AI conversations with the flexibility to choose how your chats are stored. Use Local Mode without an account or Session Mode to securely access your conversations across devices.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-4 mb-12 w-full max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: '300ms' }}>
              <button 
                onClick={() => navigate('/chat?mode=local')}
                className="w-full sm:w-auto px-8 py-3.5 bg-navy-900 hover:bg-navy-800 text-white font-medium rounded-xl transition-all shadow-float flex items-center justify-center gap-2 group"
              >
                Try Local Mode
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button 
                onClick={() => navigate(user ? '/chat?mode=session' : '/signup')}
                className="w-full sm:w-auto px-8 py-3.5 bg-white border border-border text-navy-900 font-medium rounded-xl hover:bg-ivory-200 transition-all shadow-sm flex items-center justify-center gap-2"
              >
                {user ? 'Start Chatting' : 'Create Free Account'}
              </button>

              {/* Microsoft Store Button */}
              <a 
                href="https://apps.microsoft.com/store/detail/9N8XCW81FHBC?cid=DevShareMCLPCS" 
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-6 py-3.5 bg-[#F3F1EE] border border-border text-navy-900 font-medium rounded-xl hover:bg-[#EBE9E4] transition-all shadow-sm flex items-center justify-center gap-2 group"
              >
                <MicrosoftIcon className="w-5 h-5 text-navy-700 group-hover:text-cobalt-600 transition-colors" />
                <div className="text-left">
                  <p className="text-[10px] text-navy-500 leading-none mb-1">Get it on</p>
                  <p className="text-sm font-bold leading-none">Microsoft Store</p>
                </div>
              </a>
            </div>

            {/* Feature Bullets */}
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-navy-500 mb-16 animate-fade-in" style={{ animationDelay: '400ms' }}>
              {['No credit card required', 'SSO & Enterprise Ready', 'Zero-knowledge local storage'].map((itemText, i) => (
                <div key={i} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cobalt-600" />
                  <span>{itemText}</span>
                </div>
              ))}
            </div>

            {/* Product Showcase Mockup */}
            <ProductShowcase />
          </div>
        </section>

        {/* 02 - Windows Desktop Availability Section */}
        <WindowsSection />

        {/* 03 - Use Cases */}
        <PremiumUseCases />

        {/* 04 - Architecture */}
        <PremiumArchitecture />

        {/* 05 - Platform Capabilities */}
        <PremiumFeatures />

        {/* 06 - Trust & Security */}
        <PremiumSecurity />

        {/* 07 - Footer */}
        <PremiumFooter />
      </main>
    </div>
  );
};

export default PremiumTest;
