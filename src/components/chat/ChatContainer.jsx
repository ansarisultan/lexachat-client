import { useEffect, useMemo, useRef, useState } from 'react';
import Message from './Message';
import { 
  Brain, 
  Zap, 
  Shield, 
  Sparkles,
  MessageSquare,
  Bot,
  WifiOff
} from 'lucide-react';

const ChatContainer = ({
  messages,
  isLoading,
  apiStatus,
  isSessionMode = false,
  isSimpleQuery = false,
  onEditPrompt,
  onRegenerateResponse,
  onSetAiVersion
}) => {
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);
  const prevLengthRef = useRef(0);
  const prevLastMessageKeyRef = useRef('');
  const messageRefs = useRef({});
  const [isLightweightMode, setIsLightweightMode] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setIsLightweightMode(window.innerWidth < 768 || motionQuery.matches);
    };
    update();
    motionQuery.addEventListener?.('change', update);
    window.addEventListener('resize', update);
    return () => {
      motionQuery.removeEventListener?.('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const sessionParticles = useMemo(() => {
    const particleCount = isLightweightMode ? 6 : 14;
    return Array.from({ length: particleCount }).map(() => ({
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 5}s`,
      animationDuration: `${3 + Math.random() * 5}s`
    }));
  }, [isLightweightMode]);

  // Keep every newly added message visible from its start.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const prevLength = prevLengthRef.current;
      const lastMessage = messages[messages.length - 1];
      const behavior = window.innerWidth < 768 ? 'auto' : 'smooth';
      const lastMessageKey = lastMessage
        ? `${lastMessage.id || messages.length - 1}-${lastMessage.activeVersion ?? ''}-${lastMessage.timestamp || ''}-${(lastMessage.text || '').length}`
        : '';
      const hasLastMessageChanged = Boolean(lastMessage) && lastMessageKey !== prevLastMessageKeyRef.current;

      if ((messages.length > prevLength || hasLastMessageChanged) && lastMessage) {
        const key = lastMessage.id || `${messages.length - 1}`;
        const node = messageRefs.current[key];
        if (node) {
          node.scrollIntoView({
            behavior,
            block: 'start'
          });
        }
      } else if (messagesEndRef.current && messages.length > 0 && isLoading) {
        messagesEndRef.current.scrollIntoView({
          behavior,
          block: 'end'
        });
      }

      prevLengthRef.current = messages.length;
      prevLastMessageKeyRef.current = lastMessageKey;
    }, 120);

    return () => clearTimeout(timeoutId);
  }, [messages, isLoading]);

  // Get API status icon and color
  const getApiStatusInfo = () => {
    switch(apiStatus) {
      case 'groq':
        return {
          icon: Zap,
          color: 'text-green-400',
          bg: 'bg-green-400/10',
          text: `Connected to FuncLexa Core`
        };
      case 'mock':
        return {
          icon: Bot,
          color: 'text-yellow-400',
          bg: 'bg-yellow-400/10',
          text: 'Demo Mode - Add API key for full features'
        };
      default:
        return {
          icon: WifiOff,
          color: 'text-red-400',
          bg: 'bg-red-400/10',
          text: 'Offline Mode - Limited functionality'
        };
    }
  };

  const apiStatusInfo = getApiStatusInfo();
  const ApiStatusIcon = apiStatusInfo.icon;
  const sessionThemeBackground = isSessionMode ? (
    <div className="fixed inset-0 pointer-events-none">
      {/* Background Theme */}
      {/* Gradient Orbs */}
      {!isLightweightMode && (
        <div className="absolute inset-0">
          <div className="absolute top-16 left-4 sm:left-10 w-56 h-56 sm:w-96 sm:h-96 bg-electric-cyan/20 rounded-full blur-[96px] sm:blur-[128px] animate-pulse-slow" />
          <div className="absolute bottom-12 right-2 sm:right-10 w-64 h-64 sm:w-[500px] sm:h-[500px] bg-neon-purple/20 rounded-full blur-[96px] sm:blur-[128px] animate-pulse-slow delay-1000" />
          <div className="hidden sm:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] lg:w-[600px] lg:h-[600px] bg-neon-green/10 rounded-full blur-[128px] animate-pulse-slow delay-2000" />
        </div>
      )}

      {/* Grid Overlay */}
      {!isLightweightMode && <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />}

      {/* Floating Particles */}
      {!isLightweightMode && (
        <div className="absolute inset-0">
          {sessionParticles.map((particle, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-electric-cyan/30 rounded-full animate-float"
              style={particle}
            />
          ))}
        </div>
      )}

      {/* Enhanced session depth */}
      <div className="absolute inset-0 bg-gradient-to-br from-electric-cyan/[0.03] via-transparent to-neon-purple/[0.04]" />
      {!isLightweightMode && (
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(0,229,255,0.15) 0px, rgba(0,229,255,0.15) 2px, transparent 2px, transparent 8px)'
          }}
        />
      )}
    </div>
  ) : null;

  // Empty state - Welcome section
  if (messages.length === 0) {
    return (
      <div
        ref={containerRef}
        className={`lexa-chat-stage flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden scroll-smooth overscroll-contain custom-scrollbar ${
          isSessionMode
            ? 'bg-gradient-to-b from-primary-bg/30 via-card-bg/30 to-transparent backdrop-blur-[1px]'
            : 'bg-gradient-to-b from-primary-bg via-secondary-bg/30 to-gray-900/20'
        } relative`}
      >
        {sessionThemeBackground}
        {!isSessionMode && (
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 left-1/3 h-72 w-72 rounded-full bg-electric-cyan/10 blur-[120px]" />
            <div className="absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-neon-purple/10 blur-[140px]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(0,229,255,0.06),transparent_45%),radial-gradient(circle_at_80%_10%,rgba(139,92,246,0.05),transparent_40%),radial-gradient(circle_at_50%_85%,rgba(34,197,94,0.04),transparent_45%)]" />
          </div>
        )}
        <div
          className={`relative z-10 min-h-full flex flex-col items-center justify-start pt-[var(--chat-header-offset,132px)] px-3 xs:px-4 sm:px-6 md:px-8 lg:px-12 ${
            isSessionMode ? 'pb-36 sm:pb-40' : 'pb-16'
          }`}
        >
       <div className="max-w-4xl mx-auto">

            
            {/* API Status Banner */}
            {apiStatus === 'mock' && (
              <div className="mb-6 sm:mb-8 animate-slide-down">
                <div className="max-w-2xl mx-auto bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 
                  border border-yellow-500/30 rounded-xl p-4 backdrop-blur-sm">
                  <div className="flex items-center justify-center gap-3">
                    <Bot className="w-5 h-5 text-yellow-400" />
                    <div className="text-center">
                      <p className="text-yellow-300 font-medium text-sm sm:text-base">
                        Demo Mode Active
                      </p>
                      <p className="text-yellow-400/80 text-xs sm:text-sm mt-1">
                        Add your Funclexa API key in .env file for full functionality
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Hero Section - Responsive */}
            <div className="text-center mb-6 sm:mb-8 md:mb-12 lg:mb-16 animate-fade-up animate-once">
              
              {/* Animated Bot Icon - Responsive sizing */}
              <div className="relative inline-block mb-8 sm:mb-10 md:mb-12">
                
                <div className="absolute inset-0 bg-gradient-to-r from-electric-cyan to-neon-purple 
                  rounded-3xl blur-xl opacity-20 animate-pulse animate-gradient-move" />
                
                <div className="relative w-14 h-14 xs:w-16 xs:h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 
                  rounded-2xl bg-gradient-to-br from-electric-cyan/20 to-neon-purple/20 
                  border border-electric-cyan/30 p-2 xs:p-3 backdrop-blur-sm animate-[float_4s_ease-in-out_infinite]">
                  
                  <div className="w-full h-full rounded-xl bg-primary-bg/80 flex items-center justify-center">
                    <Bot className="w-7 h-7 xs:w-8 xs:h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 
                      text-electric-cyan animate-pulse-slow" />
                  </div>
                </div>
                
                <div className="absolute -top-1 -right-1 xs:-top-1 xs:-right-1 sm:-top-2 sm:-right-2 
                  w-5 h-5 xs:w-6 xs:h-6 sm:w-8 sm:h-8 bg-neon-green/20 rounded-full 
                  border border-neon-green/30 flex items-center justify-center backdrop-blur-sm animate-bounce">
                  <Sparkles className="w-2.5 h-2.5 xs:w-3 xs:h-3 sm:w-4 sm:h-4 text-neon-green" />
                </div>
                
              </div>

              {/* Responsive Typography */}
       <div className="welcome-frame inline-block">
  <h1 className="px-6 py-3
    text-3xl xs:text-4xl sm:text-3xl md:text-4xl lg:text-5xl
    font-bold
  ">
    <span className="
      bg-gradient-to-r
      from-electric-cyan
      via-neon-purple
      to-electric-cyan
      bg-clip-text
      text-transparent
      bg-[length:200%_auto]
    ">
      Welcome to LexaChat AI
    </span>
  </h1>
</div>


<h2 className="text-lg sm:text-xl font-medium tracking-wide mb-2">
  <span className="text-gray-400">A</span>{" "}
  <span className="
    bg-gradient-to-r
    from-electric-cyan
    to-neon-purple
    bg-clip-text
    text-transparent
    font-semibold
  ">
    FuncLexa₂.₀
  </span>{" "}
  <span className="text-gray-400">Project</span>
</h2>



              {/* API Status Indicator */}
              <div className="mt-4 sm:mt-6">
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 
                  rounded-full ${apiStatusInfo.bg} border ${apiStatusInfo.color.replace('text-', 'border-')}/30 
                  backdrop-blur-sm animate-fade-in`}>
                  <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${apiStatusInfo.color.replace('text-', 'bg-')} 
                    animate-pulse`}></div>
                  <ApiStatusIcon className={`w-3 h-3 sm:w-4 sm:h-4 ${apiStatusInfo.color}`} />
                  <span className={`text-xs sm:text-sm font-medium ${apiStatusInfo.color}`}>
                    {apiStatusInfo.text}
                  </span>
                </div>
              </div>
              
            </div>

            {/* Feature Cards - Responsive Grid */}
            <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 mb-6 sm:mb-8 md:mb-12">
              
              {[
                {
                  icon: Zap,
                  title: "Built for Speed",
                  desc: "Real-time, low-latency intelligence",
                  color: "from-electric-cyan to-cyan-400"
                },
                {
                  icon: Brain,
                  title: "Context Smart",
                  desc: "Understands code, tasks & ideas",
                  color: "from-neon-purple to-purple-400"
                },
                {
                  icon: Shield,
                  title: "Privacy by Design",
                  desc: "Local-first, user-controlled experience",
                  color: "from-neon-green to-green-400"
                }
              ].map((feature, index) => (
                
                <div
                  key={index}
                  className="group relative overflow-hidden border border-gray-800 rounded-xl p-4 sm:p-5 md:p-6 
                    bg-card-bg/40 hover:bg-card-bg/60 backdrop-blur-sm
                    transition-all duration-300 hover:-translate-y-1 hover:shadow-xl 
                    hover:border-electric-cyan/30 hover:shadow-electric-cyan/5
                    animate-fade-up animate-once"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Animated background effect */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.color}/5 opacity-0 
                    group-hover:opacity-100 transition-opacity duration-500 blur-xl -z-10`} />
                  
                  <div className={`w-9 h-9 xs:w-10 xs:h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 
                    rounded-lg bg-gradient-to-br ${feature.color}/20 flex items-center justify-center mb-3 
                    group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                    <feature.icon className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6 text-electric-cyan" />
                  </div>
                  
                  <h3 className="font-semibold text-sm xs:text-base sm:text-lg text-white mb-1 sm:mb-2">
                    {feature.title}
                  </h3>
                  
                  <p className="text-gray-400 text-xs xs:text-sm leading-snug">
                    {feature.desc}
                  </p>
                  
                </div>
                
              ))}
              
            </div>

            {/* Example Prompts - Responsive */}
            <div className="max-w-4xl mx-auto mb-6 sm:mb-8 md:mb-12 animate-fade-up animate-once" 
                 style={{ animationDelay: '300ms' }}>
              
              <div className="flex items-center gap-2 mb-3 sm:mb-4 md:mb-6 justify-center">
                <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-electric-cyan animate-pulse-slow" />
                <h2 className="text-base sm:text-lg md:text-xl font-semibold text-white">
                 Ask FLexa anything…

                </h2>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
                
                {[
                  "Optimize my React app for real-world performance  ",
                  "Explain complex ideas in a simple way  ",
                  "Help me debug this Python function"
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    className="group relative overflow-hidden rounded-xl border border-gray-800 
                      bg-gray-900/40 hover:bg-gray-800/60 p-3 sm:p-4 text-left
                      transition-all duration-300 hover:scale-[1.02] active:scale-95
                      hover:border-electric-cyan/30 animate-fade-up hover:shadow-md"
                    style={{ animationDelay: `${350 + idx * 100}ms` }}
                    onClick={() => {
                      // Dispatch event for InputArea to pick up
                      const event = new CustomEvent('examplePrompt', { detail: { prompt } });
                      window.dispatchEvent(event);
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-electric-cyan/0 via-electric-cyan/5 to-electric-cyan/0 
                      translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                    <div className="flex items-center gap-4">
                      <div className="w-1.5 h-1.5 rounded-full bg-electric-cyan/50 group-hover:bg-electric-cyan 
                        transition-colors duration-300" />
                      <p className="text-xs sm:text-sm text-gray-300 group-hover:text-white relative z-10 text-left">
                        {prompt}
                      </p>
                    </div>
                  </button>
                ))}
                
              </div>
              
            </div>

            {/* Quick Start Tips - Responsive */}
            <div className="mt-6 sm:mt-8 md:mt-12 text-center animate-fade-up animate-once" 
                 style={{ animationDelay: '600ms' }}>
              
              <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 
                rounded-full bg-card-bg/40 border border-gray-800 backdrop-blur-sm
                hover:border-electric-cyan/30 transition-all duration-300 hover:scale-105
                group cursor-default">
                
                <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-electric-cyan animate-spin-slow" />
                <span className="text-xs sm:text-sm text-gray-400 group-hover:text-gray-300">
                  Tip: Press Enter to send, Shift+Enter for new line
                </span>
                
              </div>
              
            </div>
            
          </div>
        </div>
      </div>
    );
  }

  // Chat messages view - Responsive
  return (
   <div
  ref={containerRef}
  style={{
    scrollPaddingTop: 'var(--chat-header-offset, 132px)',
    paddingTop: 'var(--chat-header-offset, 132px)'
  }}
  className={`
    lexa-chat-stage
    flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-smooth w-full
    ${isSessionMode ? 'bg-gradient-to-b from-primary-bg/20 via-card-bg/20 to-transparent' : 'bg-gradient-to-b from-primary-bg/30 via-secondary-bg/20 to-transparent'}
    custom-scrollbar
    ${isSessionMode ? 'pb-36 sm:pb-40' : 'pb-28 sm:pb-36'}
    relative
  `}
>
    {sessionThemeBackground}
    {!isSessionMode && (
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-16 left-1/4 h-56 w-56 rounded-full bg-electric-cyan/8 blur-[110px]" />
        <div className="absolute -bottom-20 right-1/3 h-64 w-64 rounded-full bg-neon-purple/10 blur-[130px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(0,229,255,0.05),transparent_45%),radial-gradient(circle_at_75%_20%,rgba(139,92,246,0.05),transparent_45%),radial-gradient(circle_at_50%_90%,rgba(34,197,94,0.04),transparent_50%)]" />
      </div>
    )}
    <div className="relative z-10">
    {/* ONE width controller ONLY */}
    <div
  className="
    w-full
    sm:max-w-4xl
    mx-auto
    px-2 sm:px-4 md:px-6
    py-3 sm:py-4 md:py-6
    space-y-3 sm:space-y-4 md:space-y-6
  "
>

      {messages.map((msg, index) => (
        <div
          key={msg.id || index}
          ref={(node) => {
            const key = msg.id || `${index}`;
            if (node) {
              messageRefs.current[key] = node;
            } else {
              delete messageRefs.current[key];
            }
          }}
          style={{
            scrollMarginTop: 'calc(var(--chat-header-offset, 132px) + 8px)',
            ...(index >= messages.length - 12 ? { animationDelay: `${(index % 12) * 40}ms` } : {})
          }}
          className={
            index >= messages.length - 12
              ? `animate-fade-in animate-once ${msg.sender === 'user' ? 'animate-slide-left' : 'animate-slide-right'}`
              : ''
          }
        >
          <Message
            message={msg}
            isUser={msg.sender === 'user'}
            apiStatus={apiStatus}
            messageIndex={index}
            onEditPrompt={onEditPrompt}
            onRegenerateResponse={onRegenerateResponse}
            onSetAiVersion={onSetAiVersion}
          />
        </div>
      ))}
    </div>
        {/* Loading indicator — skip entirely for simple/fast queries */}
        {isLoading && !isSimpleQuery && (
          <div className="flex mb-4 animate-fade-in px-2">
            <div className="max-w-[75%]">
              <div className="flex items-center gap-1.5 mb-2">
                <div className="w-1.5 h-1.5 rounded-full bg-electric-cyan/60 animate-pulse" />
                <span className="text-[11px] text-electric-cyan/80 font-medium tracking-wide">
                  Lexa is thinking
                </span>
              </div>
              <div className="bg-card-bg/70 backdrop-blur-sm rounded-xl rounded-tl-none px-4 py-3 border border-white/10">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-electric-cyan rounded-full animate-bounce" style={{animationDelay:'0ms'}} />
                    <span className="w-1.5 h-1.5 bg-electric-cyan rounded-full animate-bounce" style={{animationDelay:'150ms'}} />
                    <span className="w-1.5 h-1.5 bg-electric-cyan rounded-full animate-bounce" style={{animationDelay:'300ms'}} />
                  </div>
                  <span className="text-sm text-gray-400">Working on it…</span>
                </div>
              </div>
            </div>
          </div>
        )}

        
        {/* API Status Indicator in Chat */}
        {apiStatus !== 'groq' && messages.length > 0 && (
          <div className="flex justify-center animate-fade-in">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 
              rounded-full ${apiStatusInfo.bg} border ${apiStatusInfo.color.replace('text-', 'border-')}/30 
              backdrop-blur-sm text-xs sm:text-sm`}>
              <ApiStatusIcon className={`w-3 h-3 sm:w-4 sm:h-4 ${apiStatusInfo.color}`} />
              <span className={apiStatusInfo.color}>{apiStatusInfo.text}</span>
            </div>
          </div>
        )}
        
        {/* Scroll anchor - Responsive height */}
      <div ref={messagesEndRef} className="h-6" />

    </div>
    </div>
  );
};

export default ChatContainer;
