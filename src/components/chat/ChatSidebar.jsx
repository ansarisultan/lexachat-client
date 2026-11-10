import React, { useState, useRef } from 'react';
import { Plus, Trash2, Search, Settings, Download, Upload, ShieldCheck, X } from 'lucide-react';

const ChatSidebar = ({ 
  sessions: sessionsProp, 
  sessionsData, 
  currentSessionId, 
  onSelectSession, 
  onNewChat, 
  onDeleteSession, 
  onClose,
  onImportData 
}) => {
  const [search, setSearch] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const fileInputRef = useRef(null);

  const sessions = sessionsProp || sessionsData || [];
  const filteredSessions = sessions.filter(s => (s.name || '').toLowerCase().includes(search.toLowerCase()));

  // Export Logic
  const handleExport = () => {
    const dataStr = JSON.stringify(sessions, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lexachat-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Import Logic
  const handleImport = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        if (Array.isArray(importedData)) {
          if (window.confirm(`Import ${importedData.length} chats? This will load the backup data.`)) {
            if (onImportData) {
              onImportData(importedData);
            }
            alert("Import successful!");
          }
        } else {
          alert("Invalid backup file format.");
        }
      } catch (err) {
        alert("Error parsing the JSON file.");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="w-full h-full bg-[#1A1A1A] border-r border-white/5 flex flex-col font-sans relative z-20">
      
      {/* Header */}
      <div className="p-4 border-b border-white/5">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-[#E5E5E5] tracking-tight">Local Workspace</span>
          {onClose && (
            <button 
              onClick={onClose} 
              className="lg:hidden p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
              title="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button 
          onClick={onNewChat} 
          className="w-full mt-3 py-2.5 bg-[#E5E5E5] text-[#121212] hover:bg-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
        >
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
            className="w-full pl-9 pr-3 py-2 bg-[#121212] border border-white/5 rounded-lg text-sm text-[#E5E5E5] placeholder:text-gray-600 focus:outline-none focus:border-white/20 transition-all"
          />
        </div>
      </div>

      {/* Session List */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5">
        {filteredSessions.map((session) => (
          <div
            key={session.id}
            onClick={() => onSelectSession?.(session.id)}
            className={`group relative flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
              currentSessionId === session.id ? 'bg-white/10 text-white font-medium' : 'text-gray-400 hover:bg-white/5'
            }`}
          >
            <span className="truncate text-sm pr-6">{session.name || 'Untitled Chat'}</span>
            <button
              onClick={(e) => { e.stopPropagation(); onDeleteSession?.(session.id); }}
              className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400 transition-all absolute right-2"
              title="Delete chat"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Settings & Import/Export */}
      <div className="p-3 border-t border-white/5 bg-[#121212]">
        {showSettings ? (
          <div className="space-y-2 mb-3">
            <button onClick={handleExport} className="w-full flex items-center justify-center gap-2 py-2 bg-white/5 border border-white/10 text-gray-300 text-xs font-medium rounded-lg hover:bg-white/10 transition-colors">
              <Download className="w-3.5 h-3.5" /> Export Data
            </button>
            
            {/* Hidden File Input for Import */}
            <input type="file" accept=".json" ref={fileInputRef} onChange={handleImport} className="hidden" />
            
            <button onClick={() => fileInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 py-2 bg-white/5 border border-white/10 text-gray-300 text-xs font-medium rounded-lg hover:bg-white/10 transition-colors">
              <Upload className="w-3.5 h-3.5" /> Import Data
            </button>
            <button onClick={() => setShowSettings(false)} className="w-full text-center text-xs text-gray-500 hover:text-white py-1">
              Close
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setShowSettings(true)}
            className="w-full flex items-center justify-center gap-2 py-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors text-sm font-medium"
          >
            <Settings className="w-4 h-4" /> Settings
          </button>
        )}

        <div className="flex items-center gap-2 mt-3 px-1">
          <ShieldCheck className="w-4 h-4 text-green-400" />
          <span className="text-[10px] text-gray-500 font-medium">Stored Locally</span>
        </div>
      </div>
    </div>
  );
};

export default ChatSidebar;
