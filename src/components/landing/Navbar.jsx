import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Bot, 
  Menu, 
  X, 
  ChevronDown,
  LogIn,
  UserPlus,
  LogOut,
  Settings,
  User,
  MessageSquare,
  Sparkles,
  Zap,
  Shield,
  Globe
} from 'lucide-react';

const Navbar = ({ onOpenSupport }) => {
  const navigate = useNavigate();
  const { user, isAuthenticated, hasStoredToken, logout } = useAuth();
  const canOpenSession = isAuthenticated || hasStoredToken;
  
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHovering, setIsHovering] = useState(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [activeLink, setActiveLink] = useState('home');

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setIsOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#home', icon: Bot, id: 'home' },
    { name: 'Features', href: '#features', icon: Zap, id: 'features' },
    { name: 'Modes', href: '#modes', icon: Globe, id: 'modes' },
    { name: 'How It Works', href: '#how-it-works', icon: Sparkles, id: 'how-it-works' },
    { name: 'Security', href: '#security', icon: Shield, id: 'security' }
  ];

  const handleLinkClick = (id) => {
    setActiveLink(id);
    setIsOpen(false);
    
    // Smooth scroll to section
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = async () => {
    await logout();
    setShowUserMenu(false);
    navigate('/');
  };

  const handleMyChats = () => {
    setShowUserMenu(false);
    setIsOpen(false);
    navigate('/chat');
  };

  const handleOpenSettings = () => {
    setShowUserMenu(false);
    setIsOpen(false);
    navigate('/chat?openSettings=1');
  };

  const handleOpenLexaChat = () => {
    setShowUserMenu(false);
    setIsOpen(false);
    navigate('/chat?mode=session');
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500
                    ${isScrolled 
                      ? 'bg-primary-bg/95 backdrop-blur-xl border-b border-gray-800/50 py-3' 
                      : 'bg-transparent py-5'
                    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link 
            to="/" 
            className="relative group"
            onClick={() => handleLinkClick('home')}
          >
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-electric-cyan to-neon-purple 
                              rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                <div className="relative w-10 h-10 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-purple p-0.5">
                  <div className="w-full h-full rounded-xl bg-primary-bg flex items-center justify-center">
                    <Bot className="w-6 h-6 text-electric-cyan group-hover:scale-110 transition-transform duration-300" />
                  </div>
                </div>
              </div>
              <div className="flex flex-col">
                <div className="welcome-frame inline-block">
                  <span className="block text-xl font-bold bg-gradient-to-r from-electric-cyan to-neon-purple 
                                 bg-clip-text text-transparent px-3 py-1">
                    LexaChat
                  </span>
                </div>
                {/* <span className="text-[10px] text-gray-500 -mt-1">AI Assistant</span> */}
              </div>
            </div>
            
            {/* Hover glow effect */}
            <div className="absolute -inset-2 bg-gradient-to-r from-electric-cyan/20 to-neon-purple/20 
                          rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                onMouseEnter={() => setIsHovering(link.id)}
                onMouseLeave={() => setIsHovering(null)}
                className={`relative px-4 py-2 rounded-xl transition-all duration-300 group
                          ${activeLink === link.id 
                            ? 'text-electric-cyan' 
                            : 'text-gray-300 hover:text-white'
                          }`}
              >
                {/* Background glow */}
                <div className={`absolute inset-0 bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 
                              rounded-xl transition-opacity duration-300
                              ${isHovering === link.id ? 'opacity-100' : 'opacity-0'}`} />
                
                <div className="relative flex items-center gap-2">
                  <link.icon className={`w-4 h-4 transition-all duration-300
                                        ${isHovering === link.id ? 'text-electric-cyan scale-110' : ''}`} />
                  <span className="text-sm font-medium">{link.name}</span>
                </div>

                {/* Active indicator */}
                {activeLink === link.id && (
                  <div className="absolute -bottom-2 left-0 right-0 h-0.5 bg-gradient-to-r 
                                from-electric-cyan to-neon-purple rounded-full" />
                )}
              </button>
            ))}
          </div>

         
          {/* Desktop Auth Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            {canOpenSession ? (
              <div className="relative">
                <button
                  onClick={handleOpenLexaChat}
                  className="mr-2 px-4 py-2 rounded-xl border border-electric-cyan/35 bg-electric-cyan/10 text-electric-cyan text-sm font-medium hover:bg-electric-cyan/20 transition-colors"
                >
                  Open LexaChat
                </button>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-3 px-4 py-2 rounded-xl bg-card-bg/50 
                           border border-gray-800 hover:border-electric-cyan/30 
                           transition-all duration-300 group"
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-electric-cyan/20 to-neon-purple/20 
                                flex items-center justify-center">
                    <User className="w-4 h-4 text-electric-cyan" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-white">{user?.name || 'User'}</p>
                    <p className="text-xs text-gray-400">Session Mode</p>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300
                                        ${showUserMenu ? 'rotate-180' : ''}`} />
                </button>

                {/* User Menu Dropdown */}
                {showUserMenu && (
                  <div className="absolute top-full right-0 mt-2 w-64 bg-secondary-bg/95 
                                backdrop-blur-xl border border-gray-800 rounded-2xl shadow-2xl 
                                overflow-hidden animate-fade-up">
                    {/* User Info */}
                    <div className="p-4 border-b border-gray-800">
                      <p className="text-sm font-medium text-white">{user?.name}</p>
                      <p className="text-xs text-gray-400 mt-1">{user?.email}</p>
                    </div>

                    {/* Menu Items */}
                    <div className="p-2">
                      <button
                        onClick={handleMyChats}
                        className="w-full px-4 py-3 rounded-xl text-left text-gray-300 
                                       hover:text-white hover:bg-gradient-to-r hover:from-electric-cyan/10 
                                       hover:to-neon-purple/10 transition-all duration-300 flex items-center gap-3"
                      >
                        <MessageSquare className="w-4 h-4 text-electric-cyan" />
                        <span className="text-sm">My Chats</span>
                      </button>
                      <button
                        onClick={handleOpenSettings}
                        className="w-full px-4 py-3 rounded-xl text-left text-gray-300 
                                       hover:text-white hover:bg-gradient-to-r hover:from-electric-cyan/10 
                                       hover:to-neon-purple/10 transition-all duration-300 flex items-center gap-3"
                      >
                        <Settings className="w-4 h-4 text-neon-purple" />
                        <span className="text-sm">Settings</span>
                      </button>
                      <button 
                        onClick={handleLogout}
                        className="w-full px-4 py-3 rounded-xl text-left text-gray-300 
                                 hover:text-white hover:bg-gradient-to-r hover:from-red-500/10 
                                 hover:to-red-500/5 transition-all duration-300 flex items-center gap-3 mt-1"
                      >
                        <LogOut className="w-4 h-4 text-red-400" />
                        <span className="text-sm">Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-5 py-2.5 rounded-xl text-gray-300 hover:text-white 
                           hover:bg-card-bg/50 border border-transparent hover:border-gray-800 
                           transition-all duration-300 flex items-center gap-2 group"
                >
                  <LogIn className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span className="text-sm font-medium">Login</span>
                </Link>

                <Link
                  to="/signup"
                  className="relative group/btn overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-electric-cyan to-neon-purple 
                                rounded-xl opacity-100 group-hover/btn:opacity-90 transition-opacity" />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent 
                                translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />
                  
                  <div className="relative px-5 py-2.5 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-white group-hover/btn:scale-110 transition-transform" />
                    <span className="text-sm font-medium text-white">Sign Up</span>
                    <Sparkles className="w-3 h-3 text-white opacity-0 group-hover/btn:opacity-100 
                                      transition-opacity group-hover/btn:rotate-12" />
                  </div>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 rounded-xl bg-card-bg/50 border border-gray-800 
                     hover:border-electric-cyan/30 transition-all duration-300"
          >
            {isOpen ? (
              <X className="w-6 h-6 text-gray-300" />
            ) : (
              <Menu className="w-6 h-6 text-gray-300" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`lg:hidden absolute top-full left-0 right-0 transition-all duration-500
                      ${isOpen 
                        ? 'opacity-100 translate-y-0' 
                        : 'opacity-0 -translate-y-4 pointer-events-none'
                      }`}>
        <div className="bg-secondary-bg/95 backdrop-blur-xl border-t border-gray-800 shadow-2xl">
          <div className="max-w-7xl mx-auto px-4 py-4">
            {/* Mobile Navigation Links */}
            <div className="space-y-1">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleLinkClick(link.id)}
                  className={`w-full px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-300
                            ${activeLink === link.id 
                              ? 'bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 text-electric-cyan' 
                              : 'text-gray-300 hover:bg-gray-800/50'
                            }`}
                >
                  <link.icon className={`w-5 h-5 ${activeLink === link.id ? 'text-electric-cyan' : ''}`} />
                  <span className="text-sm font-medium">{link.name}</span>
                  
                  {activeLink === link.id && (
                    <Sparkles className="w-4 h-4 text-electric-cyan ml-auto animate-pulse" />
                  )}
                </button>
              ))}
              <button
                onClick={() => {
                  setIsOpen(false);
                  onOpenSupport?.();
                }}
                className="w-full px-4 py-3 rounded-xl flex items-center gap-3 text-gray-300 hover:bg-gray-800/50 transition-all duration-300"
              >
                <Shield className="w-5 h-5" />
                <span className="text-sm font-medium">Contact Support</span>
              </button>
            </div>

            {/* Mobile Auth Section */}
            <div className="mt-4 pt-4 border-t border-gray-800">
              {canOpenSession ? (
                <div className="space-y-3">
                  <div className="px-4 py-3 bg-card-bg/30 rounded-xl">
                    <p className="text-sm font-medium text-white">{user?.name}</p>
                    <p className="text-xs text-gray-400">{user?.email}</p>
                  </div>

                  <button
                    onClick={handleOpenLexaChat}
                    className="w-full px-4 py-3 rounded-xl text-left text-gray-300 hover:text-white hover:bg-gradient-to-r hover:from-electric-cyan/10 hover:to-neon-purple/10 transition-all duration-300 flex items-center gap-3"
                  >
                    <Sparkles className="w-5 h-5 text-electric-cyan" />
                    <span className="text-sm">Open LexaChat</span>
                  </button>
                  
                  <button
                    onClick={handleMyChats}
                    className="w-full px-4 py-3 rounded-xl text-left text-gray-300 
                                   hover:text-white hover:bg-gradient-to-r hover:from-electric-cyan/10 
                                   hover:to-neon-purple/10 transition-all duration-300 flex items-center gap-3"
                  >
                    <MessageSquare className="w-5 h-5 text-electric-cyan" />
                    <span className="text-sm">My Chats</span>
                  </button>
                  
                  <button
                    onClick={handleOpenSettings}
                    className="w-full px-4 py-3 rounded-xl text-left text-gray-300 
                                   hover:text-white hover:bg-gradient-to-r hover:from-electric-cyan/10 
                                   hover:to-neon-purple/10 transition-all duration-300 flex items-center gap-3"
                  >
                    <Settings className="w-5 h-5 text-neon-purple" />
                    <span className="text-sm">Settings</span>
                  </button>
                  
                  <button 
                    onClick={handleLogout}
                    className="w-full px-4 py-3 rounded-xl text-left text-gray-300 
                             hover:text-white hover:bg-gradient-to-r hover:from-red-500/10 
                             hover:to-red-500/5 transition-all duration-300 flex items-center gap-3"
                  >
                    <LogOut className="w-5 h-5 text-red-400" />
                    <span className="text-sm">Logout</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full px-4 py-3 rounded-xl bg-card-bg/50 border border-gray-800 
                             text-gray-300 hover:text-white hover:border-electric-cyan/30 
                             transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-5 h-5" />
                    <span className="text-sm font-medium">Login</span>
                  </Link>

                  <Link
                    to="/signup"
                    onClick={() => setIsOpen(false)}
                    className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-purple 
                             text-white font-medium flex items-center justify-center gap-2
                             hover:shadow-[0_0_30px_rgba(0,229,255,0.3)] transition-all duration-300"
                  >
                    <UserPlus className="w-5 h-5" />
                    <span className="text-sm font-medium">Sign Up</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Mode Indicator */}
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse" />
                <span>AI Ready</span>
              </div>
              <span>•</span>
              <span>Free Access</span>
              <span>•</span>
              <span>No Login Required</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
