import React, { useState } from 'react';
import { ArrowRight, Bot, Github, Linkedin, Globe } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LegalModal from './LegalModal';

// Official X (formerly Twitter) Logo
const XLogo = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkColumn = ({ title, links }) => (
  <div>
    <h3 className="mb-4 text-sm font-semibold text-navy-900">{title}</h3>
    <ul className="space-y-3 text-sm text-navy-500">
      {links.map(([label, href = '#']) => (
        <li key={label}>
          {href.startsWith('http') ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-navy-900">
              {label}
            </a>
          ) : href.startsWith('/') ? (
            <Link to={href} className="transition-colors hover:text-navy-900">{label}</Link>
          ) : (
            <a href={href} className="transition-colors hover:text-navy-900">{label}</a>
          )}
        </li>
      ))}
    </ul>
  </div>
);

const PremiumFooter = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState('privacy');

  const scrollToTop = (e) => {
    if (e) e.preventDefault();
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    if (window.location.pathname !== '/' && window.location.pathname !== '/premium-test') {
      navigate('/');
      setTimeout(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
        document.documentElement.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
        document.body.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
        const hero = document.getElementById('hero');
        if (hero) hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    document.documentElement.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    document.body.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    const hero = document.getElementById('hero');
    if (hero) {
      hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openLegal = (tab) => {
    setLegalTab(tab);
    setLegalModalOpen(true);
  };

  return (
    <>
      <footer id="footer" className="border-t border-border bg-white pb-10 pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Call to Action Banner */}
          <div className="flex flex-col items-center justify-between gap-8 border-b border-border pb-16 text-center md:flex-row md:text-left">
            <div>
              <h2 className="mb-2 text-3xl font-semibold text-navy-900">
                Ready to experience LexaChat?
              </h2>
              <p className="text-navy-500">
                Start exploring smarter AI conversations with LexaChat.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              <a 
                href="#features" 
                className="rounded-lg border border-border bg-ivory-100 px-6 py-3 font-medium text-navy-900 shadow-subtle hover:bg-ivory-200"
              >
                Explore Features
              </a>
              <button 
                onClick={() => navigate(user ? '/chat?mode=session' : '/signup')} 
                className="flex items-center gap-2 rounded-lg bg-navy-900 px-6 py-3 font-medium text-white shadow-subtle hover:bg-navy-800"
              >
                Start Chatting <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Links Grid */}
          <div className="grid grid-cols-2 gap-8 py-16 md:grid-cols-4 lg:grid-cols-5">
            <div className="col-span-2">
              <Link 
                to="/" 
                onClick={scrollToTop}
                className="mb-4 flex items-center gap-2 cursor-pointer group w-max"
                title="Back to Top"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 shadow-sm group-hover:scale-105 transition-transform">
                  <Bot className="h-5 w-5 text-white" />
                </span>
                <span className="text-xl font-semibold tracking-tight text-navy-900">LexaChat</span>
              </Link>
              <p className="mb-6 max-w-xs text-sm text-navy-500">
                LexaChat is an AI-powered conversational workspace offering flexible local storage and cloud-synchronized chat experiences.
              </p>
              
              {/* Social Media & Developer Links */}
              <div className="flex items-center gap-4">
                <a 
                  aria-label="GitHub" 
                  href="https://github.com/ansarisultan" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-navy-500 hover:text-navy-900 transition-colors"
                  title="GitHub @ansarisultan"
                >
                  <Github className="h-5 w-5" />
                </a>
                <a 
                  aria-label="X (Twitter)" 
                  href="https://x.com/ansari_sultan07" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-navy-500 hover:text-navy-900 transition-colors"
                  title="X (Twitter) @ansari_sultan07"
                >
                  <XLogo className="h-5 w-5" />
                </a>
                <a 
                  aria-label="LinkedIn" 
                  href="https://www.linkedin.com/in/SultanSAnsari" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-navy-500 hover:text-navy-900 transition-colors"
                  title="LinkedIn SultanSAnsari"
                >
                  <Linkedin className="h-5 w-5" />
                </a>
                <a 
                  aria-label="Portfolio" 
                  href="https://sultanansari.online" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-navy-500 hover:text-navy-900 transition-colors"
                  title="Developer Portfolio"
                >
                  <Globe className="h-5 w-5" />
                </a>
              </div>
            </div>

            <LinkColumn 
              title="Product" 
              links={[
                ["Features", "#features"], 
                ["Modes", "#modes"], 
                ["Download (Windows)", "#download"],
                ["Changelog", "#changelog"]
              ]} 
            />
            <LinkColumn 
              title="Resources" 
              links={[
                ["Getting Started", "/docs#3-getting-started"], 
                ["Core Features", "/docs#2-core-features"], 
                ["Help & Support", "/docs#4-developer-productivity-features"]
              ]} 
            />
            <LinkColumn 
              title="Explore" 
              links={[
                ["LexaChat Web", "/chat?mode=local"], 
                ["Developer Portfolio", "https://sultanansari.online"],
                ["Voice", "/voice"], 
                ["System Status", "#status"]
              ]} 
            />
          </div>

          {/* Bottom Copyright */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-sm text-navy-500 md:flex-row">
            <p>© 2026 LexaChat. All rights reserved.</p>
            <div className="flex gap-6">
              <button 
                type="button"
                onClick={() => openLegal('privacy')} 
                className="hover:text-navy-900 transition-colors"
              >
                Privacy
              </button>
              <button 
                type="button"
                onClick={() => openLegal('terms')} 
                className="hover:text-navy-900 transition-colors"
              >
                Terms
              </button>
              <button 
                type="button"
                onClick={() => openLegal('security')} 
                className="hover:text-navy-900 transition-colors"
              >
                Security
              </button>
            </div>
          </div>

        </div>
      </footer>

      {/* Privacy, Terms, Security Popup Modal */}
      <LegalModal 
        isOpen={legalModalOpen} 
        onClose={() => setLegalModalOpen(false)} 
        initialTab={legalTab} 
      />
    </>
  );
};

export default PremiumFooter;
