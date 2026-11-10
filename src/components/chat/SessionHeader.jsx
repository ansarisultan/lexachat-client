import React from 'react';
import { Menu, Link as LinkIcon, Plus, Settings, Globe } from 'lucide-react';

const SessionHeader = ({ 
  sessionName, 
  onToggleSidebar, 
  onNewChat, 
  onOpenSettings, 
  onOpenShare,
  onShare,
  isWebSearchEnabled, 
  onToggleWebSearch 
}) => {
  const handleShare = () => {
    if (onShare) onShare();
    else if (onOpenShare) onOpenShare();
  };

  return (
    <header className="h-14 sm:h-16 bg-[#121212]/90 backdrop-blur-md flex items-center justify-between px-2.5 sm:px-4 border-b border-white/5 sticky top-0 z-30 font-sans">
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
        <button onClick={onToggleSidebar} className="p-1.5 sm:p-2 -ml-1 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors flex-shrink-0" title="Toggle sidebar">
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-1 text-xs sm:text-sm font-semibold text-gray-200 flex-shrink-0">
          LexaChat
        </div>
        <div className="hidden sm:block w-px h-4 bg-white/10 mx-1"></div>
        <span className="hidden sm:inline-block text-xs sm:text-sm font-medium text-gray-400 truncate max-w-[120px] md:max-w-[200px]">
          {sessionName || 'New Chat'}
        </span>
      </div>

      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
        <button 
          onClick={handleShare}
          className="p-1.5 sm:px-3 sm:py-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors text-xs sm:text-sm font-medium flex items-center gap-1.5"
          title="Share Chat"
        >
          <LinkIcon className="w-4 h-4" /> <span className="hidden md:inline">Share</span>
        </button>

        <button 
          onClick={onToggleWebSearch}
          className={`p-1.5 sm:px-2.5 sm:py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-all border flex items-center gap-1.5 ${
            isWebSearchEnabled 
              ? 'bg-navy-800/90 border-navy-700 text-white shadow-sm' 
              : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'
          }`}
          title={isWebSearchEnabled ? 'Web Search is ON' : 'Web Search is OFF'}
        >
          <Globe className="w-4 h-4" /> 
          <span className="hidden lg:inline">{isWebSearchEnabled ? 'Search On' : 'Search Off'}</span>
        </button>

        <button 
          onClick={onOpenSettings} 
          className="p-1.5 sm:p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-white/10 mx-0.5 sm:mx-1"></div>

        <button 
          onClick={onNewChat} 
          className="p-1.5 sm:px-3 sm:py-1.5 bg-white text-black hover:bg-gray-200 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center gap-1.5"
          title="New Chat"
        >
          <Plus className="w-4 h-4" /> <span className="hidden sm:inline">New</span>
        </button>
      </div>
    </header>
  );
};

export default SessionHeader;
