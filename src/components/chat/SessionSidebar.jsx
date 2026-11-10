import React, { useState } from 'react';
import { Plus, Trash2, Search, Settings, Cloud, X, MoreHorizontal, Star } from 'lucide-react';

const SessionSidebar = ({ 
  sessions: sessionsProp, 
  sessionsData, 
  currentSessionId, 
  onSelectSession, 
  onNewChat, 
  onDeleteSession, 
  onClose, 
  user, 
  onOpenSettings 
}) => {
  const [search, setSearch] = useState('');
  const sessionList = sessionsProp || sessionsData || [];
  const filteredSessions = Array.isArray(sessionList)
    ? sessionList.filter(s => (s?.name || '').toLowerCase().includes(search.toLowerCase()))
    : [];

  return (
    <div className="w-full h-full bg-[#0A0A0A] border-r border-white/5 flex flex-col font-sans relative z-20">
      
      {/* Header */}
      <div className="p-4 border-b border-white/5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#1A1A1A] border border-white/10 flex items-center justify-center text-xs font-bold text-white overflow-hidden">
              {user?.avatar ? <img src={user.avatar} alt="user" className="w-full h-full object-cover" /> : user?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="text-xs font-bold text-white">Session Mode</p>
              <p className="text-[10px] text-gray-400 flex items-center gap-1"><Cloud className="w-3 h-3"/> Cloud Synced</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button onClick={onOpenSettings} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-colors" title="Settings">
              <Settings className="w-4 h-4" />
            </button>
            {onClose && (
              <button 
                onClick={onClose} 
                className="lg:hidden p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-md transition-colors"
                title="Close sidebar"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Fixed Color: Solid White */}
        <button onClick={onNewChat} className="w-full py-2.5 bg-[#E5E5E5] text-[#121212] hover:bg-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm">
          New Chat
        </button>
      </div>

      {/* Search */}
      <div className="px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#121212] border border-white/10 rounded-lg text-sm text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-white/20 transition-all"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5">
        {filteredSessions.map((session) => (
          <div
            key={session.id}
            onClick={() => onSelectSession?.(session.id)}
            // Removed the cyan border-l-2
            className={`group relative flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
              currentSessionId === session.id ? 'bg-white/10 text-white font-medium' : 'text-gray-400 hover:bg-white/5'
            }`}
          >
            <span className="truncate text-sm pr-12">{session.name || 'Untitled Chat'}</span>
            <div className="absolute right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={(e) => { e.stopPropagation(); onDeleteSession?.(session.id); }} className="p-1 text-gray-500 hover:text-red-400 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-white/5 bg-[#121212]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-xs font-medium text-gray-300">Connected</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionSidebar;
