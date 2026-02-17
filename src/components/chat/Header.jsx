import { useEffect, useRef, useState } from 'react';
import ThemeToggle from '../common/ThemeToggle';
import {
  Bot,
  Menu,
  Plus,
  MessageSquare,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Globe
} from 'lucide-react';

const Header = ({
  sessionName,
  onNewChat,
  messageCount,
  setSidebarOpen,
  mode = 'local',
  webSearchEnabled = true,
  onToggleWebSearch
}) => {
  const [isHovering, setIsHovering] = useState(false);
  const headerRef = useRef(null);
  const isSessionMode = mode === 'session';
  const headerShellClass = isSessionMode
    ? 'border-electric-cyan/20 bg-gradient-to-r from-primary-bg/88 via-secondary-bg/88 to-primary-bg/88 shadow-[0_12px_45px_-30px_rgba(0,229,255,0.55)]'
    : 'border-gray-800/50 bg-primary-bg/90';

  useEffect(() => {
    const applyHeaderOffset = () => {
      const height = headerRef.current?.offsetHeight || 88;
      document.documentElement.style.setProperty('--chat-header-offset', `${height + 40}px`);
    };

    applyHeaderOffset();
    window.addEventListener('resize', applyHeaderOffset);
    return () => window.removeEventListener('resize', applyHeaderOffset);
  }, []);

  return (
    <div
      ref={headerRef}
      className={`sticky top-0 z-30 py-3 px-4 md:px-6 border-b backdrop-blur-xl animate-soft-drop ${headerShellClass}`}
    >
      <div className="max-w-[2000px] mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
          <button
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="p-2 rounded-lg hover:bg-white/10 transition block"
            aria-label="Toggle sidebar"
          >
            <Menu size={20} className="text-electric-cyan" />
          </button>

          <div className="flex items-center gap-3 md:gap-4 min-w-0">
            <div className="relative group">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-electric-cyan to-neon-purple p-0.5 animate-gradient-rotate">
                <div className="w-full h-full rounded-xl bg-card-bg/90 backdrop-blur-sm flex items-center justify-center group-hover:bg-card-bg transition-all duration-300">
                  <Bot className="w-6 h-6 md:w-7 md:h-7 text-electric-cyan group-hover:scale-110 transition-transform duration-300" />
                </div>
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 md:w-5 md:h-5 bg-neon-green rounded-full flex items-center justify-center animate-pulse">
                <Sparkles className="w-2 h-2 md:w-3 md:h-3 text-primary-bg" />
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-electric-cyan via-neon-purple to-electric-cyan bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-shift">
                  LexaChat
                </h1>
                <ChevronRight className="w-4 h-4 text-gray-500 hidden md:block" />
                <span className="text-sm md:text-base font-medium text-gray-300 truncate hidden md:block">
                  {sessionName}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs md:text-sm text-gray-400 mt-1">
                <MessageSquare className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0" />
                <span className="truncate">{sessionName}</span>
                <span className="hidden sm:inline">• {messageCount} messages</span>
                {isSessionMode && (
                  <span className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-electric-cyan/30 bg-electric-cyan/10 text-electric-cyan">
                    <ShieldCheck className="w-3 h-3" />
                    Session Vault
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onToggleWebSearch}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border transition-colors ${
              webSearchEnabled
                ? 'border-electric-cyan/40 bg-electric-cyan/10 text-electric-cyan'
                : 'border-white/20 bg-secondary-bg/70 text-gray-300'
            }`}
            title={webSearchEnabled ? 'Web search is enabled' : 'Web search is disabled'}
          >
            <Globe className="w-3.5 h-3.5" />
            <span className="text-xs font-medium hidden sm:inline">{webSearchEnabled ? 'Web On' : 'Web Off'}</span>
          </button>

          <ThemeToggle />

          <div className="md:hidden px-3 py-1.5 rounded-lg bg-card-bg/85 border border-white/15">
            <span className="text-sm font-medium text-gray-300">
              {messageCount}
            </span>
          </div>

          <button
            onClick={onNewChat}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-cyan/15 to-neon-purple/15 border border-electric-cyan/30 text-electric-cyan hover:from-electric-cyan/25 hover:to-neon-purple/25 transition-all duration-300 text-sm font-medium flex items-center gap-2 hover:shadow-[0_0_30px_rgba(0,229,255,0.2)] active:scale-95 group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-electric-cyan/0 via-electric-cyan/10 to-electric-cyan/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />

            <Plus
              className={`w-4 h-4 transition-transform duration-300 ${
                isHovering ? 'rotate-90' : ''
              }`}
            />
            <span className="hidden md:inline">New Chat</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;
