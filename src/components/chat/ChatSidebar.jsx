import { useEffect, useMemo, useState } from 'react';
import {
  MessageSquare,
  Trash2,
  Plus,
  Clock,
  Search,
  Download,
  Upload,
  Database,
  ChevronRight,
  Sparkles,
  User,
  ShieldCheck,
  Activity,
  Zap,
  Pencil,
  Check,
  Settings
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import chatStorage from '../../services/chatStorageFactory';

const ChatSidebar = ({
  mode = 'local',
  userName = 'User',
  userAvatar = '',
  sessionsData = [],
  onDeleteSession,
  onLocalSessionsChanged,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onRenameSession,
  onOpenSettings
}) => {
  const [search, setSearch] = useState('');
  const [storageUsage, setStorageUsage] = useState({ kilobytes: 0 });
  const [nowTick, setNowTick] = useState(Date.now());
  const [renameSessionId, setRenameSessionId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const isSessionMode = mode === 'session';

  useEffect(() => {
    if (!isSessionMode) {
      const usage = chatStorage.getStorageUsage();
      setStorageUsage(usage);
      return;
    }

    const timer = window.setInterval(() => {
      setNowTick(Date.now());
    }, 30000);

    return () => window.clearInterval(timer);
  }, [isSessionMode, sessionsData.length]);

  const handleNewChat = () => {
    if (!isSessionMode) {
      chatStorage.clearCurrentSession();
    }
    onNewChat(null);
  };

  const handleSelectSession = (sessionId) => {
    if (!isSessionMode) {
      chatStorage.setCurrentSession(sessionId);
    }
    onSelectSession(sessionId);
  };

  const handleDeleteSession = async (sessionId, event) => {
    event.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this chat?')) return;

    if (onDeleteSession) {
      await onDeleteSession(sessionId);
      return;
    }

    if (!isSessionMode) {
      chatStorage.deleteSession(sessionId);
      if (onLocalSessionsChanged) {
        onLocalSessionsChanged();
      }
      if (sessionId === currentSessionId) {
        handleNewChat();
      }
    }
  };

  const startRename = (session, event) => {
    event.stopPropagation();
    setRenameSessionId(session.id);
    setRenameValue(session.name || '');
  };

  const submitRename = async (sessionId, event) => {
    event?.stopPropagation?.();
    const next = renameValue.trim();
    if (!next) return;
    await onRenameSession?.(sessionId, next);
    setRenameSessionId(null);
    setRenameValue('');
  };

  const handleExport = () => {
    const data = chatStorage.exportSessions();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `lexachat-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const success = chatStorage.importSessions(loadEvent.target.result);
      if (success) {
        alert('Chats imported successfully!');
        if (onLocalSessionsChanged) {
          onLocalSessionsChanged();
        }
      } else {
        alert('Error importing chats. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleClearAll = () => {
    if (!window.confirm('Are you sure you want to delete ALL chat history? This cannot be undone.')) {
      return;
    }

    chatStorage.clearAllSessions();
    if (onLocalSessionsChanged) {
      onLocalSessionsChanged();
    }
    handleNewChat();
  };

  const normalizedSessions = useMemo(() => {
    const source = Array.isArray(sessionsData) ? sessionsData : [];

    return source
      .map((session, index) => {
        const safe = session || {};
        return {
          ...safe,
          id: safe.id || `${safe.name || 'session'}-${safe.updatedAt || index}`,
          name: typeof safe.name === 'string' && safe.name.trim() ? safe.name : 'Untitled Chat',
          lastMessage: typeof safe.lastMessage === 'string' ? safe.lastMessage : '',
          messages: Array.isArray(safe.messages) ? safe.messages : [],
          updatedAt: safe.updatedAt || safe.createdAt || new Date().toISOString()
        };
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [sessionsData]);

  const normalizedSearch = search.toLowerCase();
  const filteredSessions = normalizedSessions.filter((session) =>
    session.name.toLowerCase().includes(normalizedSearch)
    || session.lastMessage.toLowerCase().includes(normalizedSearch)
  );

  const totalMessages = normalizedSessions.reduce((sum, session) => sum + session.messages.length, 0);
  const mostActiveSession = normalizedSessions.reduce((best, session) => {
    if (!best || session.messages.length > best.messages.length) {
      return session;
    }
    return best;
  }, null);
  const latestSyncTime = normalizedSessions[0]?.updatedAt;
  const relativeSync = latestSyncTime
    ? formatDistanceToNow(new Date(latestSyncTime), { addSuffix: true })
    : 'no sync yet';
  const activityScore = Math.min(100, totalMessages * 3 + normalizedSessions.length * 5);
  const userInitial = (userName || 'U').trim().charAt(0).toUpperCase();
  const sessionSidebarTheme = isSessionMode ? (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-b from-primary-bg/35 via-card-bg/25 to-primary-bg/35" />
      <div className="absolute -top-12 -left-14 h-44 w-44 rounded-full bg-electric-cyan/20 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-52 w-52 rounded-full bg-neon-purple/20 blur-3xl" />
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, rgba(0,229,255,0.14) 0px, rgba(0,229,255,0.14) 2px, transparent 2px, transparent 8px)'
        }}
      />
    </div>
  ) : null;

  return (
    <div className={`lexa-sidebar w-64 h-[100svh] md:h-[100dvh] flex flex-col border-r border-electric-cyan/20 shadow-[0_0_30px_rgba(0,229,255,0.08)] animate-soft-drop relative overflow-hidden ${isSessionMode ? 'bg-primary-bg/95' : 'bg-gradient-to-b from-secondary-bg via-[#0B1328] to-secondary-bg'}`}>
      {sessionSidebarTheme}
      <div className="relative z-10 flex h-full flex-col">
      <div className="p-4 border-b border-electric-cyan/20 bg-gradient-to-r from-electric-cyan/5 to-neon-purple/5 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white flex items-center">
            <MessageSquare className="w-5 h-5 mr-2 text-electric-cyan" />
            Chat History
          </h2>
          <button
            onClick={handleNewChat}
            className="p-2 bg-gradient-to-r from-electric-cyan/20 to-neon-purple/20 hover:from-electric-cyan/30 hover:to-neon-purple/30 rounded-lg transition-all duration-300 group"
            title="New Chat"
          >
            <Plus className="w-4 h-4 text-electric-cyan group-hover:scale-110 transition-transform" />
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder={isSessionMode ? 'Search cloud sessions...' : 'Search chats...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-card-bg border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-electric-cyan/50 focus:ring-1 focus:ring-electric-cyan/20 transition-all"
          />
        </div>

        {isSessionMode && (
          <div className="mt-3 welcome-frame">
            <div className="rounded-xl border border-electric-cyan/20 bg-[#0d1a33]/80 p-2.5">
              <div className="flex items-center gap-2.5 mb-2.5">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-electric-cyan/20 to-sky-400/20 border border-electric-cyan/30 flex items-center justify-center text-xs font-semibold text-white overflow-hidden">
                  {userAvatar ? (
                    <img src={userAvatar} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    userInitial
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] text-electric-cyan uppercase tracking-[0.12em]">Session Vault</p>
                  <p className="text-xs text-white truncate font-semibold leading-tight">{userName}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Secure cloud workspace</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenSettings?.()}
                  className="h-7 w-7 rounded-md border border-electric-cyan/25 bg-card-bg/60 hover:bg-electric-cyan/10 text-gray-300 hover:text-electric-cyan grid place-items-center transition-colors"
                  title="Open settings"
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center mb-2.5">
                <div className="rounded-lg bg-card-bg/60 border border-electric-cyan/20 py-1.5">
                  <p className="text-[10px] uppercase tracking-wide text-gray-400">Chats</p>
                  <p className="text-xs font-semibold text-white">{normalizedSessions.length}</p>
                </div>
                <div className="rounded-lg bg-card-bg/60 border border-electric-cyan/20 py-1.5">
                  <p className="text-[10px] uppercase tracking-wide text-gray-400">Msgs</p>
                  <p className="text-xs font-semibold text-white">{totalMessages}</p>
                </div>
                <div className="rounded-lg bg-card-bg/60 border border-electric-cyan/20 py-1.5">
                  <p className="text-[10px] uppercase tracking-wide text-gray-400">Power</p>
                  <p className="text-xs font-semibold text-white">{activityScore}%</p>
                </div>
              </div>

              <div className="h-1.5 bg-card-bg/70 rounded-full overflow-hidden border border-electric-cyan/20">
                <div
                  className="h-full bg-gradient-to-r from-electric-cyan to-neon-purple transition-all duration-700"
                  style={{ width: `${activityScore}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px] text-gray-300">
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-neon-green" />
                  <span>Encrypted sync {relativeSync}</span>
                </div>
                <button
                  onClick={() => {
                    if (mostActiveSession?.id) {
                      handleSelectSession(mostActiveSession.id);
                    }
                  }}
                  disabled={!mostActiveSession?.id}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-electric-cyan/10 border border-electric-cyan/20 text-electric-cyan disabled:opacity-40"
                  title="Jump to most active session"
                >
                  <Zap className="w-3 h-3" />
                  Focus
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto scroll-smooth overscroll-contain px-2 pt-3 pb-2">
        {filteredSessions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-electric-cyan/10 to-neon-purple/10 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-400 mb-2">No chat history yet</p>
            <p className="text-sm text-gray-500">Start a new conversation!</p>
            <button
              onClick={handleNewChat}
              className="mt-4 px-4 py-2 bg-gradient-to-r from-electric-cyan/20 to-neon-purple/20 hover:from-electric-cyan/30 hover:to-neon-purple/30 text-electric-cyan rounded-lg text-sm transition-all duration-300"
            >
              Start New Chat
            </button>
          </div>
        ) : (
          filteredSessions.map((session) => (
            <div
              key={session.id}
              className={`group p-3 rounded-lg mb-2 cursor-pointer transition-all duration-200 hover-lift ${
                currentSessionId === session.id
                  ? 'bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 border border-electric-cyan/30'
                  : 'hover:bg-gray-800/50 border border-transparent hover:border-gray-700'
              }`}
              onClick={() => handleSelectSession(session.id)}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center">
                    <MessageSquare className={`w-4 h-4 mr-2 ${currentSessionId === session.id ? 'text-electric-cyan' : 'text-gray-500'}`} />
                    {renameSessionId === session.id ? (
                      <input
                        value={renameValue}
                        onChange={(event) => setRenameValue(event.target.value)}
                        onClick={(event) => event.stopPropagation()}
                        onBlur={(event) => {
                          void submitRename(session.id, event);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') void submitRename(session.id, event);
                          if (event.key === 'Escape') {
                            setRenameSessionId(null);
                            setRenameValue('');
                          }
                        }}
                        autoFocus
                        className="font-medium text-white text-sm bg-card-bg/80 border border-electric-cyan/35 rounded px-2 py-0.5 outline-none w-full"
                      />
                    ) : (
                      <h3 className="font-medium text-white truncate text-sm">{session.name}</h3>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 truncate mt-1">{session.lastMessage || 'No messages yet'}</p>
                  <div className="flex items-center mt-2 text-xs text-gray-500">
                    <Clock className="w-3 h-3 mr-1" />
                    {format(new Date(session.updatedAt), 'MMM d, HH:mm')}
                    <span className="mx-2">•</span>
                    <span>{session.messages.length} messages</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  {currentSessionId === session.id && (
                    <ChevronRight className="w-4 h-4 text-electric-cyan animate-pulse" />
                  )}
                  {renameSessionId === session.id ? (
                    <button
                      onClick={(event) => void submitRename(session.id, event)}
                      className="p-1 hover:bg-gray-700 rounded opacity-100 transition-opacity"
                      title="Save title"
                    >
                      <Check className="w-4 h-4 text-neon-green transition-colors" />
                    </button>
                  ) : (
                    <button
                      onClick={(event) => startRename(session, event)}
                      className="p-1 hover:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Rename chat"
                    >
                      <Pencil className="w-4 h-4 text-gray-500 hover:text-electric-cyan transition-colors" />
                    </button>
                  )}
                  <button
                    onClick={(event) => void handleDeleteSession(session.id, event)}
                    className="p-1 hover:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete chat"
                  >
                    <Trash2 className="w-4 h-4 text-gray-500 hover:text-red-400 transition-colors" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {!isSessionMode ? (
        <div className="p-4 space-y-3 border-t border-electric-cyan/15 bg-gradient-to-t from-electric-cyan/5 to-transparent pb-[calc(env(safe-area-inset-bottom)+12px)]">
          <div className="text-xs text-gray-500 flex items-center justify-between">
            <div className="flex items-center">
              <Database className="w-3 h-3 mr-2" />
              <span>Storage: {storageUsage.kilobytes} KB</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-neon-green rounded-full mr-2 animate-pulse" />
              <span>Local</span>
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={handleExport}
              className="flex-1 px-3 py-2 text-sm bg-gradient-to-r from-electric-cyan/10 to-electric-cyan/5 hover:from-electric-cyan/20 hover:to-electric-cyan/10 border border-electric-cyan/20 rounded-lg text-electric-cyan flex items-center justify-center transition-all duration-300"
              title="Export all chats"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </button>

            <label className="flex-1 cursor-pointer">
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />
              <div className="px-3 py-2 text-sm bg-gradient-to-r from-neon-purple/10 to-neon-purple/5 hover:from-neon-purple/20 hover:to-neon-purple/10 border border-neon-purple/20 rounded-lg text-neon-purple flex items-center justify-center transition-all duration-300">
                <Upload className="w-4 h-4 mr-2" />
                Import
              </div>
            </label>
          </div>

          <button
            onClick={handleClearAll}
            disabled={normalizedSessions.length === 0}
            className="w-full px-4 py-2.5 text-sm font-medium text-slate-200 rounded-xl bg-gradient-to-r from-electric-cyan/10 to-neon-purple/10 border border-electric-cyan/20 backdrop-blur-md hover:from-electric-cyan/20 hover:to-neon-purple/20 hover:border-electric-cyan/40 hover:text-white transition-all duration-300 ease-out hover:shadow-[0_0_20px_-5px_rgba(0,255,255,0.4)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none"
          >
            Clear All History
          </button>
        </div>
      ) : (
        <div className="p-4 border-t border-electric-cyan/15 bg-gradient-to-t from-electric-cyan/5 to-transparent pb-[calc(env(safe-area-inset-bottom)+12px)] space-y-2">
          <div className="text-xs text-gray-300 flex items-center justify-between px-3 py-2 rounded-lg border border-electric-cyan/20 bg-card-bg/60">
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-electric-cyan" />
              <span>Cloud lane active</span>
            </div>
            <span className="text-neon-green">Live</span>
          </div>
          <div className="text-[11px] text-gray-400 px-1">Last refresh: {latestSyncTime ? format(new Date(latestSyncTime), 'MMM d, HH:mm:ss') : `syncing ${nowTick}`}</div>
        </div>
      )}
      </div>
    </div>
  );
};

export default ChatSidebar;


