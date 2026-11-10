import { useEffect, useState } from 'react';
import { Bot, ChevronRight, Menu, X, User } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PremiumNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const links = [
    { label: 'Modes', href: '#modes' },
    { label: 'Features', href: '#features' },
    { label: 'Download', href: '#download', badge: 'Beta' },
    { label: 'Documentation', href: '/docs' }
  ];

  const scrollToTop = (e) => {
    if (e) e.preventDefault();
    setIsOpen(false);

    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }

    if (location.pathname !== '/' && location.pathname !== '/premium-test') {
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

  const handleLinkClick = (e, href) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      setIsOpen(false);
      if (location.pathname !== '/') {
        navigate(`/${href}`);
      } else {
        const element = document.querySelector(href);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    } else {
      setIsOpen(false);
    }
  };

  return (
    <nav className={`fixed top-0 z-50 w-full transition-all duration-300 ${isScrolled ? 'border-b border-border bg-ivory-100/80 py-3 shadow-subtle backdrop-blur-md' : 'bg-transparent py-5'}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo */}
        <Link 
          to="/" 
          onClick={scrollToTop}
          className="flex items-center gap-2 cursor-pointer group"
          title="LexaChat Home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 shadow-sm group-hover:scale-105 transition-transform">
            <Bot className="h-5 w-5 text-white" />
          </span>
          <span className="text-xl font-semibold tracking-tight text-navy-900">LexaChat</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-8 text-sm font-medium text-navy-700 md:flex">
          {links.map(({ label, href, badge }) => (
            href.startsWith('/') ? (
              <Link key={label} to={href} className="transition-colors hover:text-navy-900 flex items-center gap-1.5">
                <span>{label}</span>
                {badge && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-cobalt-50 text-cobalt-600 border border-cobalt-200">
                    {badge}
                  </span>
                )}
              </Link>
            ) : (
              <a 
                key={label} 
                href={href} 
                onClick={(e) => handleLinkClick(e, href)}
                className="transition-colors hover:text-navy-900 cursor-pointer flex items-center gap-1.5"
              >
                <span>{label}</span>
                {badge && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-cobalt-50 text-cobalt-600 border border-cobalt-200">
                    {badge}
                  </span>
                )}
              </a>
            )
          ))}
        </div>

        {/* Desktop Auth & CTA */}
        <div className="hidden items-center gap-4 md:flex">
          {user ? (
            <button
              onClick={() => navigate('/chat?mode=session')}
              className="flex items-center gap-2.5 p-1 pr-3 rounded-full border border-border bg-white hover:bg-ivory-100 transition-all shadow-subtle group"
              title={user.name || user.email || 'My Account'}
            >
              <div className="w-8 h-8 rounded-full bg-navy-900 text-white flex items-center justify-center text-xs font-bold overflow-hidden shadow-sm">
                {user.avatar ? (
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  (user.name?.charAt(0) || user.email?.charAt(0) || 'U').toUpperCase()
                )}
              </div>
              <span className="text-xs font-semibold text-navy-800 max-w-[120px] truncate">
                {user.name || user.email?.split('@')[0] || 'Account'}
              </span>
            </button>
          ) : (
            <button 
              onClick={() => navigate('/login')} 
              className="text-sm font-medium text-navy-700 transition-colors hover:text-navy-900"
            >
              Sign in
            </button>
          )}

          <button 
            onClick={() => navigate(user ? '/chat?mode=session' : '/signup')} 
            className="flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white shadow-subtle transition-colors hover:bg-navy-800"
          >
            Start Chatting <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button 
          onClick={() => setIsOpen((open) => !open)} 
          className="text-navy-900 md:hidden p-1.5 rounded-lg hover:bg-ivory-200 transition-colors" 
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="mx-4 mt-3 rounded-xl border border-border bg-white p-3 shadow-float md:hidden">
          <div className="grid gap-1">
            {links.map(({ label, href, badge }) => (
              href.startsWith('/') ? (
                <Link 
                  onClick={() => setIsOpen(false)} 
                  key={label} 
                  to={href} 
                  className="rounded-lg px-3 py-2 text-sm font-medium text-navy-700 hover:bg-ivory-100 flex items-center justify-between"
                >
                  <span>{label}</span>
                  {badge && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-cobalt-50 text-cobalt-600 border border-cobalt-200">
                      {badge}
                    </span>
                  )}
                </Link>
              ) : (
                <a 
                  onClick={(e) => handleLinkClick(e, href)} 
                  key={label} 
                  href={href} 
                  className="rounded-lg px-3 py-2 text-sm font-medium text-navy-700 hover:bg-ivory-100 cursor-pointer flex items-center justify-between"
                >
                  <span>{label}</span>
                  {badge && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-cobalt-50 text-cobalt-600 border border-cobalt-200">
                      {badge}
                    </span>
                  )}
                </a>
              )
            ))}

            <div className="my-1 border-t border-border pt-1">
              {user ? (
                <button 
                  onClick={() => { setIsOpen(false); navigate('/chat?mode=session'); }} 
                  className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-navy-900 hover:bg-ivory-100"
                >
                  <div className="w-7 h-7 rounded-full bg-navy-900 text-white flex items-center justify-center text-xs font-bold overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      (user.name?.charAt(0) || user.email?.charAt(0) || 'U').toUpperCase()
                    )}
                  </div>
                  <span className="truncate">{user.name || user.email || 'My Account'}</span>
                </button>
              ) : (
                <button 
                  onClick={() => { setIsOpen(false); navigate('/login'); }} 
                  className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-navy-700 hover:bg-ivory-100"
                >
                  Sign in
                </button>
              )}

              <button 
                onClick={() => { setIsOpen(false); navigate(user ? '/chat?mode=session' : '/signup'); }} 
                className="mt-1 w-full rounded-lg bg-navy-900 px-3 py-2.5 text-sm font-medium text-white flex items-center justify-center gap-1.5"
              >
                Start Chatting <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default PremiumNavbar;
