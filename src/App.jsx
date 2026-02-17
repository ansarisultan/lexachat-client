import { useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/chat/Header';
import ChatContainer from './components/chat/ChatContainer';
import InputArea from './components/chat/InputArea';
import ChatSidebar from './components/chat/ChatSidebar';
import chatStorage from './services/chatStorageFactory';
import apiService from './services/apiService';
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import LandingPage from './components/landing/LandingPage';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import ForgotPassword from './components/auth/ForgotPassword';
import ResetPassword from './components/auth/ResetPassword';
import VerifyEmail from './components/auth/VerifyEmail';
import ProtectedRoute from './components/auth/ProtectedRoute';

GlobalWorkerOptions.workerSrc = pdfWorker;

const API_CONFIG = {
  MODEL: 'meta-llama/llama-4-scout-17b-16e-instruct'
};

const createMessageId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
const createSessionId = () =>
  `s-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const toServerMessageShape = (message = {}) => ({
  text: typeof message.text === 'string' ? message.text : '',
  sender: message.sender === 'user' ? 'user' : 'ai',
  timestamp: message.timestamp || new Date().toISOString()
});

const detectResponseFormatHint = (text = '') => {
  const prompt = text.toLowerCase();
  if (/\b(email|e-mail|mail|letter|formal mail|support mail|cover letter)\b/.test(prompt)) {
    return 'email';
  }
  if (/\b(diagram|flowchart|flow chart|mermaid|uml|sequence diagram|erd|architecture diagram|mind map)\b/.test(prompt)) {
    return 'diagram';
  }
  if (isImageGenerationRequest(prompt)) {
    return 'image';
  }
  return null;
};

const isImageGenerationRequest = (text = '') => {
  const prompt = text.toLowerCase();
  const isDiagramRequest = /\b(diagram|flowchart|flow chart|mermaid|uml|sequence|erd|architecture)\b/.test(prompt);
  if (isDiagramRequest) return false;

  const imageTerms = /\b(image|photo|picture|illustration|artwork|art|logo|poster|avatar|wallpaper|icon|thumbnail|banner)\b/.test(prompt);
  const drawTerms = /\b(draw|sketch|paint|render|illustrate|imagine)\b/.test(prompt);
  const genTerms = /\b(generate|create|make|design|produce)\b/.test(prompt);
  const explicitImageCommand = /^\/image\b/i.test(text.trim());
  const createVisualPattern = /(generate|create|make|design|draw|render)\s+.+\s+(image|photo|picture|logo|poster|banner|art)/i.test(text);

  return explicitImageCommand || imageTerms || createVisualPattern || (drawTerms && !isDiagramRequest) || (genTerms && imageTerms);
};

const extractImagePrompt = (text = '') => {
  const normalized = text.replace(/\s+/g, ' ').trim();
  const cleaned = normalized
    .replace(/^(please\s+)?(generate|create|make|design|produce|render)\s+(an?\s+)?(image|photo|picture|illustration|artwork|logo|poster|avatar|wallpaper|icon|banner|thumbnail)\s*(of|for)?\s*/i, '')
    .replace(/^(please\s+)?(draw|sketch|paint|render|illustrate)\s+(an?\s+)?(image|photo|picture|illustration|artwork)?\s*(of|for)?\s*/i, '')
    .replace(/^\/image\s*/i, '')
    .trim();

  return cleaned.length >= 4 ? cleaned : normalized;
};

const buildImageResponse = (text = '') => {
  const prompt = extractImagePrompt(text);
  const enhancedPrompt = `${prompt}, highly detailed, cinematic lighting, sharp focus, digital art`;
  const seed = Date.now();
  const apiBase = String(apiService.baseURL || '/api').replace(/\/+$/, '');
  const imageUrl = `${apiBase}/ai/image?prompt=${encodeURIComponent(enhancedPrompt || 'futuristic AI assistant')}&w=1024&h=1024&seed=${seed}`;

  return `Generated image for: ${prompt}\n\n![Generated image](${imageUrl})\n\nWant a better version? Tell me style, lighting, angle, and aspect ratio.`;
};

const createVersionEntry = (text) => ({
  id: createMessageId(),
  text: typeof text === 'string' ? text : '',
  timestamp: new Date().toISOString()
});

const normalizeMessage = (message = {}) => {
  const sender = message.sender === 'user' ? 'user' : 'ai';
  const timestamp = message.timestamp || new Date().toISOString();
  const text = typeof message.text === 'string' ? message.text : '';

  if (sender === 'user') {
    return {
      ...message,
      id: message.id || createMessageId(),
      sender,
      text,
      timestamp
    };
  }

  const incomingVersions = Array.isArray(message.versions) ? message.versions : [];
  const versions = incomingVersions.length > 0
    ? incomingVersions.map((version) => ({
        id: version?.id || createMessageId(),
        text: typeof version?.text === 'string' ? version.text : '',
        timestamp: version?.timestamp || timestamp
      }))
    : [createVersionEntry(text)];

  const boundedIndex = Math.min(
    Math.max(0, Number.isFinite(message.activeVersion) ? message.activeVersion : versions.length - 1),
    versions.length - 1
  );

  return {
    ...message,
    id: message.id || createMessageId(),
    sender,
    text: versions[boundedIndex]?.text ?? text,
    versions,
    activeVersion: boundedIndex,
    timestamp,
    formatHint: message.formatHint || ''
  };
};

const normalizeMessages = (messages = []) =>
  (Array.isArray(messages) ? messages : []).map(normalizeMessage);

const mergeSessionLists = (baseList = [], incomingList = []) => {
  const byId = new Map();

  (Array.isArray(baseList) ? baseList : []).forEach((item) => {
    if (item?.id) byId.set(item.id, item);
  });

  (Array.isArray(incomingList) ? incomingList : []).forEach((item) => {
    if (item?.id) byId.set(item.id, item);
  });

  return [...byId.values()].sort(
    (a, b) => new Date(b?.updatedAt || 0).getTime() - new Date(a?.updatedAt || 0).getTime()
  );
};

const GeneralSettingsModal = ({
  open,
  user,
  selectedTheme,
  onThemeChange,
  profileName,
  onProfileNameChange,
  profileBio,
  onProfileBioChange,
  profileAvatar,
  onProfileAvatarChange,
  onAvatarFileSelect,
  saveError,
  onClose,
  onSave,
  saving
}) => {
  if (!open) return null;

  const themes = [
    { id: 'cyber', label: 'Cyber' },
    { id: 'light', label: 'Light' }
  ];

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-2xl border border-electric-cyan/30 bg-secondary-bg/95 p-6 shadow-[0_0_45px_rgba(0,229,255,0.22)] animate-soft-rise">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-electric-cyan">General Settings</p>
          <h2 className="text-2xl font-semibold text-white mt-1">Welcome, {user?.name || 'User'}</h2>
          <p className="text-sm text-gray-400 mt-2">
            Update your session preferences before you start chatting.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-gray-700 bg-card-bg/50 p-3">
            <p className="text-sm text-gray-300 mb-3">Profile</p>
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-electric-cyan/30 bg-card-bg/60 flex items-center justify-center">
                {profileAvatar ? (
                  <img src={profileAvatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-sm text-electric-cyan font-semibold">
                    {(profileName || user?.name || 'U').trim().charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => onProfileNameChange(e.target.value)}
                  placeholder="Display name"
                  className="w-full bg-card-bg/60 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-electric-cyan/40"
                />
                <textarea
                  value={profileBio}
                  onChange={(e) => onProfileBioChange(e.target.value)}
                  maxLength={280}
                  rows={2}
                  placeholder="Bio (optional)"
                  className="w-full bg-card-bg/60 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-electric-cyan/40 resize-none"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={profileAvatar}
                    onChange={(e) => onProfileAvatarChange(e.target.value)}
                    placeholder="Avatar image URL (optional)"
                    className="flex-1 bg-card-bg/60 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-electric-cyan/40"
                  />
                  <label className="px-3 py-2 text-xs rounded-lg border border-electric-cyan/30 text-electric-cyan cursor-pointer hover:bg-electric-cyan/10">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={onAvatarFileSelect}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-300 block mb-2">Theme</label>
            <div className="grid grid-cols-2 gap-2">
              {themes.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onThemeChange(theme.id)}
                  className={`px-3 py-2 rounded-lg border text-sm transition-all ${
                    selectedTheme === theme.id
                      ? 'border-electric-cyan bg-electric-cyan/15 text-electric-cyan'
                      : 'border-gray-700 bg-card-bg/60 text-gray-300 hover:border-electric-cyan/40'
                  }`}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-gray-700 bg-card-bg/50 p-3">
            <p className="text-sm text-gray-300">Storage Mode</p>
            <p className="text-xs text-gray-400 mt-1">
              Session mode is active. Chats sync securely to MongoDB cloud storage.
            </p>
          </div>
        </div>

        {saveError ? (
          <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {saveError}
          </div>
        ) : null}

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500"
          >
            Later
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-electric-cyan to-neon-purple text-white disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};

const ChatPage = () => {
  const { mode, user, updatePreferences, updateProfile } = useAuth();
  const location = useLocation();
  const isSessionMode = mode === 'session' && Boolean(user);

  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [apiStatus, setApiStatus] = useState('checking');
  const [apiModel, setApiModel] = useState('');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(() => localStorage.getItem('lexachat-theme') || 'cyber');
  const [profileName, setProfileName] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaveError, setSettingsSaveError] = useState('');
  const [activeEditMessageIndex, setActiveEditMessageIndex] = useState(null);
  const [webSearchEnabled, setWebSearchEnabled] = useState(() => {
    const saved = localStorage.getItem('lexachat-web-search-enabled');
    return saved === null ? true : saved === '1';
  });

  const currentSessionIdRef = useRef(null);
  const syncBackoffUntilRef = useRef(0);
  const pendingSyncMapRef = useRef(new Map());
  const userSessionCacheKey = useMemo(() => {
    const userKey = user?._id || user?.email;
    if (!userKey) return '';
    return `lexachat-session-cache-${userKey}`;
  }, [user?._id, user?.email]);
  const MAX_PDF_TEXT_CHARS = 12000;
  const sessionParticles = useMemo(
    () =>
      Array.from({ length: 3 }).map(() => ({
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 6}s`,
        animationDuration: `${4 + Math.random() * 5}s`
      })),
    []
  );

  useEffect(() => {
    currentSessionIdRef.current = currentSessionId;
  }, [currentSessionId]);

  useEffect(() => {
    localStorage.setItem('lexachat-web-search-enabled', webSearchEnabled ? '1' : '0');
  }, [webSearchEnabled]);

  useEffect(() => {
    setProfileName(user?.name || '');
    setProfileBio(user?.bio || '');
    setProfileAvatar(user?.avatar || '');
  }, [user?.name, user?.bio, user?.avatar]);

  useEffect(() => {
    const syncThemeFromStorage = () => {
      const stored = localStorage.getItem('lexachat-theme') || 'cyber';
      setSelectedTheme(stored);
    };

    window.addEventListener('storage', syncThemeFromStorage);
    window.addEventListener('lexachat-theme-change', syncThemeFromStorage);
    return () => {
      window.removeEventListener('storage', syncThemeFromStorage);
      window.removeEventListener('lexachat-theme-change', syncThemeFromStorage);
    };
  }, []);

  useEffect(() => {
    const userKey = user?._id || user?.email;
    if (!isSessionMode || !userKey) return;
    const storageKey = `lexachat-settings-opened-${userKey}`;
    const alreadyOpened = sessionStorage.getItem(storageKey) === '1';
    if (!alreadyOpened) {
      setShowSettingsModal(true);
      sessionStorage.setItem(storageKey, '1');
    }
  }, [isSessionMode, user]);

  useEffect(() => {
    if (showSettingsModal) {
      setSettingsSaveError('');
    }
  }, [showSettingsModal]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('openSettings') === '1') {
      setShowSettingsModal(true);
      params.delete('openSettings');
      const next = params.toString();
      window.history.replaceState(null, '', `${location.pathname}${next ? `?${next}` : ''}`);
    }
  }, [location.pathname, location.search]);

  const checkApiStatus = () => {
    setApiStatus('groq');
    setApiModel(API_CONFIG.MODEL);
  };

  const mapServerSessionToLocal = (session) => ({
    id: session.sessionId || session.id || session._id || createSessionId(),
    name: session.name || 'Chat',
    messages: normalizeMessages(session.messages || []),
    createdAt: session.createdAt || new Date().toISOString(),
    updatedAt: session.updatedAt || new Date().toISOString(),
    lastMessage: session.metadata?.lastMessage || ''
  });

  const loadSessionCache = () => {
    if (!userSessionCacheKey) return [];

    try {
      const raw = localStorage.getItem(userSessionCacheKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((session) => ({
        ...session,
        messages: normalizeMessages(session?.messages || [])
      }));
    } catch {
      return [];
    }
  };

  const saveSessionCache = (nextSessions) => {
    if (!userSessionCacheKey) return;

    try {
      localStorage.setItem(userSessionCacheKey, JSON.stringify(nextSessions));
    } catch {
      // Ignore quota errors.
    }
  };

  const pullSessionsFromServer = async () => {
    if (!isSessionMode) return [];

    try {
      const firstResponse = await apiService.get('/chats/sessions?page=1&limit=100');
      const firstData = firstResponse.data?.data || {};
      const pagination = firstData.pagination || {};
      const totalPages = Number.isFinite(pagination.pages) ? pagination.pages : 1;
      let allSessions = Array.isArray(firstData.sessions) ? [...firstData.sessions] : [];

      if (totalPages > 1) {
        for (let page = 2; page <= totalPages && page <= 10; page += 1) {
          const response = await apiService.get(`/chats/sessions?page=${page}&limit=100`);
          const nextSessions = response.data?.data?.sessions || [];
          allSessions = allSessions.concat(nextSessions);
        }
      }

      const mapped = allSessions.map(mapServerSessionToLocal);
      setSessions((prev) => mergeSessionLists(prev, mapped));
      return mapped;
    } catch (error) {
      console.error('Failed loading sessions from server:', error);
      return sessions;
    }
  };

  const loadLocalSessions = () => {
    const localSessions = chatStorage.getAllSessions();
    setSessions(localSessions);
    return localSessions;
  };

  useEffect(() => {
    const init = async () => {
      checkApiStatus();

      if (isSessionMode) {
        const cachedSessions = loadSessionCache();
        if (cachedSessions.length > 0) {
          setSessions(cachedSessions);
        }
        await pullSessionsFromServer();
        setCurrentSessionId(null);
        currentSessionIdRef.current = null;
        setMessages([]);
        return;
      }

      const localSessions = loadLocalSessions();
      const savedSessionId = chatStorage.getCurrentSession();
      if (!savedSessionId) {
        setCurrentSessionId(null);
        currentSessionIdRef.current = null;
        setMessages([]);
        return;
      }

      const active = localSessions.find((item) => item.id === savedSessionId);
      if (!active) {
        setCurrentSessionId(null);
        currentSessionIdRef.current = null;
        setMessages([]);
        return;
      }

      setCurrentSessionId(savedSessionId);
      currentSessionIdRef.current = savedSessionId;
      setMessages(normalizeMessages(active.messages || []));
    };

    void init();
  }, [isSessionMode]);

  useEffect(() => {
    if (!isSessionMode) return;
    saveSessionCache(sessions);
  }, [isSessionMode, sessions, userSessionCacheKey]);

  const syncSessionToServer = async (session) => {
    if (!isSessionMode || !session?.id) return null;
    if (Date.now() < syncBackoffUntilRef.current) return null;

    try {
      const safeMessages = Array.isArray(session.messages)
        ? session.messages.map(toServerMessageShape)
        : [];
      const response = await apiService.post('/chats/save', {
        sessionId: session.id,
        name: session.name,
        messages: safeMessages,
        metadata: {
          lastMessage: session.lastMessage || '',
          messageCount: safeMessages.length || 0
        }
      });

      const saved = mapServerSessionToLocal(response.data?.data || session);
      pendingSyncMapRef.current.delete(session.id);
      syncBackoffUntilRef.current = 0;
      return saved;
    } catch (error) {
      const status = error?.response?.status;
      if (status >= 500) {
        syncBackoffUntilRef.current = Date.now() + 30000;
      }
      pendingSyncMapRef.current.set(session.id, session);
      console.error('Failed syncing session to MongoDB:', status || error?.message || error);
      return null;
    }
  };

  useEffect(() => {
    if (!isSessionMode) return;

    const flushPending = async () => {
      if (Date.now() < syncBackoffUntilRef.current) return;

      const pending = [...pendingSyncMapRef.current.values()];
      if (pending.length === 0) return;

      for (const session of pending.slice(0, 5)) {
        const savedSession = await syncSessionToServer(session);
        if (savedSession) {
          setSessions((prev) => {
            const remaining = prev.filter((item) => item.id !== savedSession.id);
            return [savedSession, ...remaining];
          });
        }
      }
    };

    const intervalId = window.setInterval(() => {
      void flushPending();
    }, 12000);

    const handleOnline = () => {
      void flushPending();
    };
    window.addEventListener('online', handleOnline);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
    };
  }, [isSessionMode]);

  const loadSession = (sessionId, sourceSessions = sessions) => {
    const session = sourceSessions.find((item) => item.id === sessionId);
    if (!session) return;

    setMessages(normalizeMessages(session.messages || []));
    setCurrentSessionId(sessionId);
    currentSessionIdRef.current = sessionId;

    if (!isSessionMode) {
      chatStorage.setCurrentSession(sessionId);
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setCurrentSessionId(null);
    currentSessionIdRef.current = null;
    setActiveEditMessageIndex(null);

    if (!isSessionMode) {
      chatStorage.clearCurrentSession();
    }
  };

  const getSafeSessionTitle = (text) => {
    if (!text) return 'New Chat';

    const looksLikeCode =
      text.includes('return') ||
      text.includes('function') ||
      text.includes('{') ||
      text.includes(';');

    if (looksLikeCode) return 'Code Snippet';
    return text.replace(/\n/g, ' ').slice(0, 40);
  };

  const saveMessages = (newMessages) => {
    const normalizedNewMessages = normalizeMessages(newMessages);
    const activeSessionId = currentSessionIdRef.current;

    if (isSessionMode) {
      const firstUserText = normalizedNewMessages.find((m) => m.sender === 'user')?.text || '';
      const nextSessionId = activeSessionId || createSessionId();
      const existingSession = sessions.find((item) => item.id === nextSessionId);

      const nextSession = {
        id: nextSessionId,
        name: existingSession?.name || getSafeSessionTitle(firstUserText),
        messages: normalizedNewMessages,
        createdAt: existingSession?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastMessage: normalizedNewMessages[normalizedNewMessages.length - 1]?.text?.slice(0, 50) || ''
      };

      setCurrentSessionId(nextSessionId);
      currentSessionIdRef.current = nextSessionId;
      setSessions((prev) => {
        const remaining = prev.filter((item) => item.id !== nextSessionId);
        return [nextSession, ...remaining];
      });

      void syncSessionToServer(nextSession).then((savedSession) => {
        if (!savedSession) return;
        setSessions((prev) => {
          const remaining = prev.filter((item) => item.id !== savedSession.id);
          return [savedSession, ...remaining];
        });
      });

      return nextSessionId;
    }

    let localSessionId = activeSessionId;

    if (!localSessionId) {
      const firstUserText = normalizedNewMessages.find((m) => m.sender === 'user')?.text || '';
      localSessionId = Date.now().toString();
      const session = {
        id: localSessionId,
        name: getSafeSessionTitle(firstUserText),
        messages: normalizedNewMessages,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastMessage: normalizedNewMessages[normalizedNewMessages.length - 1]?.text?.slice(0, 50) || ''
      };

      setCurrentSessionId(localSessionId);
      currentSessionIdRef.current = localSessionId;
      chatStorage.setCurrentSession(localSessionId);
      chatStorage.saveSession(session);

      loadLocalSessions();
      return localSessionId;
    }

    const existingSession = sessions.find((item) => item.id === localSessionId);
    const firstUserText = normalizedNewMessages.find((m) => m.sender === 'user')?.text || '';
    chatStorage.saveSession({
      id: localSessionId,
      name: existingSession?.name || getSafeSessionTitle(firstUserText),
      messages: normalizedNewMessages,
      createdAt: existingSession?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastMessage: normalizedNewMessages[normalizedNewMessages.length - 1]?.text?.slice(0, 50) || ''
    });

    loadLocalSessions();
    return localSessionId;
  };

  const extractPdfText = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdf = await loadingTask.promise;

    const textParts = [];
    const maxPages = Math.min(pdf.numPages, 15);

    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => item.str || '')
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (pageText) {
        textParts.push(`[Page ${pageNum}] ${pageText}`);
      }
    }

    return textParts.join('\n').slice(0, MAX_PDF_TEXT_CHARS);
  };

  const extractTextFile = async (file) => {
    const raw = await file.text();
    const cleaned = raw.replace(/\r\n/g, '\n').trim();
    return cleaned.slice(0, MAX_PDF_TEXT_CHARS);
  };

  const prepareAttachments = async (attachments = []) => {
    const imageParts = [];
    const pdfParts = [];
    const textParts = [];
    const labels = [];

    for (const attachment of attachments) {
      if (!attachment) continue;

      labels.push(`${attachment.name} (${attachment.type || 'file'})`);

      if (attachment.type?.startsWith('image/') && attachment.dataUrl) {
        imageParts.push({
          type: 'image_url',
          image_url: { url: attachment.dataUrl }
        });
        continue;
      }

      if (attachment.type === 'application/pdf' && attachment.file) {
        try {
          const pdfText = await extractPdfText(attachment.file);
          if (pdfText) {
            pdfParts.push(`PDF: ${attachment.name}\n${pdfText}`);
          } else {
            pdfParts.push(`PDF: ${attachment.name}\nNo readable text was extracted from this PDF.`);
          }
        } catch {
          pdfParts.push(`PDF: ${attachment.name}\nCould not parse this PDF. Please provide important text manually.`);
        }
      }

      const extension = attachment.name?.toLowerCase().split('.').pop();
      const isTextFile =
        attachment.category === 'text' ||
        attachment.type?.startsWith('text/') ||
        ['txt', 'md', 'json', 'csv', 'js', 'jsx', 'ts', 'tsx', 'html', 'css', 'xml', 'yml', 'yaml', 'log', 'py', 'java', 'c', 'cpp', 'sql', 'sh', 'env'].includes(extension);

      if (isTextFile && attachment.file) {
        try {
          const fileText = await extractTextFile(attachment.file);
          if (fileText) {
            textParts.push(`File: ${attachment.name}\n${fileText}`);
          } else {
            textParts.push(`File: ${attachment.name}\nThis file is empty.`);
          }
        } catch {
          textParts.push(`File: ${attachment.name}\nCould not read this text file.`);
        }
      }
    }

    return { imageParts, pdfParts, textParts, labels };
  };

  const getAttachmentOperationInstruction = (options = {}) => {
    const operation = options?.attachmentOperation || 'analyze';
    const modeTag = options?.mode === 'session' ? 'Session mode is active.' : 'Local mode is active.';

    const operationPromptMap = {
      analyze: 'Analyze the attached files thoroughly and answer based on their content.',
      summarize: 'Summarize the attached files clearly with key takeaways.',
      extract: 'Extract key points, entities, dates, and critical facts from the attached files.',
      compare: 'Compare the attached files and highlight similarities, differences, and conflicts.',
      action_items: 'Create actionable next steps from the attached files with priorities.'
    };

    return `${modeTag} ${operationPromptMap[operation] || operationPromptMap.analyze}`;
  };

  const buildUserContent = (text, prepared, includeImages = true, options = {}) => {
    const textBlocks = [];
    const trimmed = (text || '').trim();
    const hasAttachments = prepared.labels.length > 0;

    if (hasAttachments) {
      textBlocks.push(`Attachment task:\n${getAttachmentOperationInstruction(options)}`);
    }
    if (trimmed) textBlocks.push(trimmed);
    if (prepared.pdfParts.length > 0) {
      textBlocks.push(`Attached PDF content:\n${prepared.pdfParts.join('\n\n')}`);
    }
    if (prepared.textParts.length > 0) {
      textBlocks.push(`Attached file text content:\n${prepared.textParts.join('\n\n')}`);
    }
    if (prepared.labels.length > 0) {
      textBlocks.push(`Attached files:\n${prepared.labels.map((label) => `- ${label}`).join('\n')}`);
    }

    const textPrompt = textBlocks.join('\n\n').trim() || 'Please analyze the attached files.';
    if (includeImages && prepared.imageParts.length > 0) {
      return [{ type: 'text', text: textPrompt }, ...prepared.imageParts];
    }

    return textPrompt;
  };

  const callGroqAPI = async (userMessage, attachments = [], options = {}) => {
    const baseMessages = Array.isArray(options?.baseMessages) ? options.baseMessages : messages;
    const conversationHistory = normalizeMessages(baseMessages).slice(-10);
    const prepared = await prepareAttachments(attachments);
    const userContent = buildUserContent(userMessage, prepared, true, options);

    const messagesPayload = [
      {
        role: 'system',
        content: `
You are LexaChat, an AI assistant built as part of the FuncLexa platform.

RESPONSE STYLE RULES (ADAPTIVE):
- For simple or short user prompts: reply in normal plain text (2-5 lines), no heading, no bullets.
- Use headings, bullet points, tables, or emoji ONLY when the user asks for detail, comparison, step-by-step, summary, list, or formatted output.
- If user asks "explain in detail", then provide well-structured markdown with sections.
- For coding answers, provide a clean code block and brief explanation only when needed.
- Avoid over-formatting simple conversations.
- Keep answers natural, clear, and directly relevant.
- Prefer polished, practical wording with concise actionable output.
- If the user asks for an email/letter, return a clean email draft with explicit lines: To:, optional CC:, Subject:, then body paragraphs.
- If the user asks for a diagram/flowchart/UML, return a fenced mermaid block.

FORMATTING DECISION:
- Simple question -> plain conversational response.
- Complex/detailed request -> structured markdown.

Current date: ${new Date().toLocaleDateString()}
`
      },
      ...conversationHistory.map((msg) => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      })),
      {
        role: 'user',
        content: userContent
      }
    ];

    try {
      const response = await apiService.post('/ai/chat', { messages: messagesPayload, webSearchEnabled });
      if (response.data?.success && response.data?.data?.content) {
        return response.data.data.content;
      }
    } catch (error) {
      if (!(error?.response?.status >= 400 && prepared.imageParts.length > 0)) {
        throw error;
      }
    }

    if (prepared.imageParts.length > 0) {
      const fallbackUserContent = buildUserContent(userMessage, prepared, false, options);
      const fallbackMessages = [
        ...messagesPayload.slice(0, -1),
        { role: 'user', content: fallbackUserContent }
      ];

      const fallbackResponse = await apiService.post('/ai/chat', { messages: fallbackMessages, webSearchEnabled });
      if (fallbackResponse.data?.success && fallbackResponse.data?.data?.content) {
        return fallbackResponse.data.data.content;
      }
    }

    throw new Error('Invalid response format from backend AI API');
  };

  const handleSendMessage = async (text, attachments = [], options = {}) => {
    const hasText = text.trim().length > 0;
    const hasAttachments = attachments.length > 0;
    if (!hasText && !hasAttachments) return;

    const operationLabelMap = {
      analyze: 'Analyze',
      summarize: 'Summarize',
      extract: 'Extract',
      compare: 'Compare',
      action_items: 'Action Items'
    };
    const operation = options?.attachmentOperation || 'analyze';
    const attachmentLine = hasAttachments
      ? `\n\nAttached (${operationLabelMap[operation] || 'Analyze'}): ${attachments.map((file) => file.name).join(', ')}`
      : '';
    const userText = (hasText ? text : 'Sent attachments for analysis.') + attachmentLine;

    const trimmedText = hasText ? text.trim() : '';
    const formatHint = detectResponseFormatHint(trimmedText);
    const editTargetIndex = Number.isInteger(options?.editTargetIndex) ? options.editTargetIndex : null;
    const baseConversation = Number.isInteger(editTargetIndex)
      ? normalizeMessages(messages.slice(0, editTargetIndex))
      : normalizeMessages(messages);

    let userMessage = null;
    let updatedMessages = normalizeMessages(messages);

    if (Number.isInteger(editTargetIndex) && updatedMessages[editTargetIndex]?.sender === 'user') {
      const existing = updatedMessages[editTargetIndex];
      userMessage = {
        ...existing,
        text: userText,
        timestamp: new Date().toISOString()
      };
      updatedMessages[editTargetIndex] = userMessage;
    } else {
      userMessage = {
        id: createMessageId(),
        text: userText,
        sender: 'user',
        timestamp: new Date().toISOString(),
        formatHint
      };
      updatedMessages = [...updatedMessages, userMessage];
    }

    setMessages(updatedMessages);
    saveMessages(updatedMessages);
    setIsLoading(true);
    setActiveEditMessageIndex(null);

    try {
      const canGenerateImage = hasText && !hasAttachments && isImageGenerationRequest(trimmedText);
      const response = canGenerateImage
        ? buildImageResponse(trimmedText)
        : await callGroqAPI(text, attachments, {
            ...options,
            baseMessages: baseConversation
          });
      const cleanResponse = typeof response === 'string' ? response.trim() : '';
      setApiStatus('groq');

      const versionEntry = createVersionEntry(cleanResponse);
      const potentialAiIndex = Number.isInteger(editTargetIndex) ? editTargetIndex + 1 : -1;
      const hasEditableAiMessage = potentialAiIndex >= 0 && updatedMessages[potentialAiIndex]?.sender === 'ai';

      let finalMessages = [...updatedMessages];
      if (hasEditableAiMessage) {
        const existingAi = normalizeMessage(finalMessages[potentialAiIndex]);
        const nextVersions = [...existingAi.versions, versionEntry];
        finalMessages[potentialAiIndex] = {
          ...existingAi,
          text: versionEntry.text,
          versions: nextVersions,
          activeVersion: nextVersions.length - 1,
          timestamp: versionEntry.timestamp,
          parentUserMessageId: userMessage.id,
          formatHint: formatHint || existingAi.formatHint || ''
        };
      } else {
        const aiMessage = {
          id: createMessageId(),
          text: cleanResponse,
          sender: 'ai',
          timestamp: new Date().toISOString(),
          parentUserMessageId: userMessage.id,
          versions: [versionEntry],
          activeVersion: 0,
          formatHint
        };
        finalMessages = [...finalMessages, aiMessage];
      }

      setMessages(finalMessages);
      saveMessages(finalMessages);
    } catch (error) {
      setApiStatus('offline');
      const errorVersion = createVersionEntry(`I apologize, but I'm having trouble connecting to the AI service. Error: ${error.message}. Please check your API configuration or try again.`);
      const errorMessage = {
        id: createMessageId(),
        text: `I apologize, but I'm having trouble connecting to the AI service. Error: ${error.message}. Please check your API configuration or try again.`,
        sender: 'ai',
        timestamp: new Date().toISOString(),
        parentUserMessageId: userMessage?.id,
        versions: [errorVersion],
        activeVersion: 0
      };

      const finalMessages = [...updatedMessages, errorMessage];
      setMessages(finalMessages);
      saveMessages(finalMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSession = (sessionId) => {
    loadSession(sessionId);
  };

  const handleDeleteSession = async (sessionId) => {
    if (isSessionMode) {
      try {
        await apiService.delete(`/chats/session/${sessionId}`);
        setSessions((prev) => prev.filter((item) => item.id !== sessionId));
      } catch (error) {
        console.error('Failed deleting cloud session:', error);
        return;
      }
    } else {
      chatStorage.deleteSession(sessionId);
      loadLocalSessions();
    }

    if (sessionId === currentSessionIdRef.current) {
      startNewChat();
    }
  };

  const handleLocalSessionsChanged = () => {
    if (!isSessionMode) {
      loadLocalSessions();
    }
  };

  const getSessionName = () => {
    if (!currentSessionId) return 'New Chat';
    const session = sessions.find((item) => item.id === currentSessionId);
    return session?.name || 'Chat';
  };

  const applyTheme = (theme) => {
    localStorage.setItem('lexachat-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    window.dispatchEvent(new Event('lexachat-theme-change'));
  };

  const handleAvatarFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    if (file.size > 1024 * 1024) {
      alert('Please upload an image smaller than 1MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProfileAvatar(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveGeneralSettings = async () => {
    setSavingSettings(true);
    setSettingsSaveError('');
    applyTheme(selectedTheme);
    if (isSessionMode) {
      const profileResult = await updateProfile({
        name: profileName,
        bio: profileBio,
        avatar: profileAvatar
      });
      if (!profileResult?.success) {
        setSavingSettings(false);
        setSettingsSaveError(profileResult?.error || 'Failed to save profile settings.');
        return;
      }

      const preferencesResult = await updatePreferences({
        theme: selectedTheme,
        defaultMode: 'session'
      });
      if (!preferencesResult?.success) {
        setSavingSettings(false);
        setSettingsSaveError(preferencesResult?.error || 'Failed to save preferences.');
        return;
      }
    }
    setSavingSettings(false);
    setShowSettingsModal(false);
  };

  const handleRequestEditPrompt = (messageIndex) => {
    const target = messages[messageIndex];
    if (!target || target.sender !== 'user') return;
    setActiveEditMessageIndex(messageIndex);
    window.dispatchEvent(new CustomEvent('editPrompt', { detail: { text: target.text, index: messageIndex } }));
  };

  const handleSetAiVersion = (messageIndex, nextVersionIndex) => {
    setMessages((prev) => {
      const cloned = [...prev];
      const target = normalizeMessage(cloned[messageIndex]);
      if (!target || target.sender !== 'ai' || !Array.isArray(target.versions) || target.versions.length === 0) {
        return prev;
      }

      const bounded = Math.min(Math.max(0, nextVersionIndex), target.versions.length - 1);
      cloned[messageIndex] = {
        ...target,
        activeVersion: bounded,
        text: target.versions[bounded].text,
        timestamp: target.versions[bounded].timestamp || target.timestamp
      };
      saveMessages(cloned);
      return cloned;
    });
  };

  const handleRegenerateResponse = async (aiMessageIndex) => {
    const current = normalizeMessages(messages);
    const aiMessage = current[aiMessageIndex];
    if (!aiMessage || aiMessage.sender !== 'ai') return;

    let userIndex = aiMessageIndex - 1;
    while (userIndex >= 0 && current[userIndex]?.sender !== 'user') {
      userIndex -= 1;
    }
    if (userIndex < 0) return;

    const userMessage = current[userIndex];
    const formatHint = detectResponseFormatHint(userMessage.text || '');

    setIsLoading(true);
    try {
      const isImageReq = isImageGenerationRequest(userMessage.text || '');
      const regenerated = isImageReq
        ? buildImageResponse(userMessage.text || '')
        : await callGroqAPI(userMessage.text || '', [], {
            mode: isSessionMode ? 'session' : 'local',
            baseMessages: current.slice(0, userIndex)
          });
      const cleanResponse = typeof regenerated === 'string' ? regenerated.trim() : '';
      const nextVersion = createVersionEntry(cleanResponse);

      const nextMessages = [...current];
      const normalizedAi = normalizeMessage(nextMessages[aiMessageIndex]);
      const nextVersions = [...normalizedAi.versions, nextVersion];
      nextMessages[aiMessageIndex] = {
        ...normalizedAi,
        versions: nextVersions,
        activeVersion: nextVersions.length - 1,
        text: nextVersion.text,
        timestamp: nextVersion.timestamp,
        formatHint: formatHint || normalizedAi.formatHint || ''
      };
      setMessages(nextMessages);
      saveMessages(nextMessages);
      setApiStatus('groq');
    } catch (error) {
      setApiStatus('offline');
      console.error('Failed regenerating response:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRenameSession = async (sessionId, nextName) => {
    const cleanedName = (nextName || '').trim();
    if (!cleanedName) return;

    const target = sessions.find((item) => item.id === sessionId);
    if (!target) return;

    const renamedSession = {
      ...target,
      name: cleanedName,
      updatedAt: new Date().toISOString()
    };

    setSessions((prev) => [
      renamedSession,
      ...prev.filter((item) => item.id !== sessionId)
    ]);

    if (isSessionMode) {
      await syncSessionToServer(renamedSession);
      return;
    }

    chatStorage.saveSession(renamedSession);
    loadLocalSessions();
  };

  return (
    <div className="relative h-screen w-full overflow-hidden flex bg-primary-bg animate-app-fade">
      <aside
        className={`
          fixed md:relative z-40
          inset-y-0 left-0
          h-full w-72 shrink-0
          bg-secondary-bg border-r border-white/10
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
        `}
      >
        <ChatSidebar
          mode={isSessionMode ? 'session' : 'local'}
          userName={user?.name || user?.email || 'User'}
          userAvatar={user?.avatar || profileAvatar || ''}
          sessionsData={sessions}
          onDeleteSession={handleDeleteSession}
          onLocalSessionsChanged={handleLocalSessionsChanged}
          currentSessionId={currentSessionId}
          onSelectSession={handleSelectSession}
          onNewChat={startNewChat}
          onRenameSession={handleRenameSession}
          onOpenSettings={() => setShowSettingsModal(true)}
        />
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="app-bg-effects fixed inset-0 overflow-hidden pointer-events-none">
        <div className="app-bg-glow absolute top-1/4 left-1/4 w-72 h-72 bg-electric-cyan/10 rounded-full blur-3xl animate-pulse" />
        <div className="app-bg-glow absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-purple/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="flex-1 flex flex-col h-full min-h-0 relative z-10 min-w-0 overflow-hidden">
        {isSessionMode && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-br from-electric-cyan/8 via-transparent to-neon-purple/10" />
            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
            <div className="absolute -top-20 left-1/3 w-80 h-80 bg-electric-cyan/15 rounded-full blur-[120px] animate-pulse-slow" />
            <div className="absolute -bottom-12 right-1/4 w-[26rem] h-[26rem] bg-neon-purple/20 rounded-full blur-[140px] animate-pulse-slow delay-1000" />
            <div className="absolute inset-0">
              {sessionParticles.map((particle, idx) => (
                <div
                  key={idx}
                  className="absolute w-1 h-1 rounded-full bg-electric-cyan/35 animate-float"
                  style={particle}
                />
              ))}
            </div>
          </div>
        )}

        <Header
          sessionName={getSessionName()}
          onNewChat={startNewChat}
          messageCount={messages.length}
          setSidebarOpen={setSidebarOpen}
          mode={isSessionMode ? 'session' : 'local'}
          userName={user?.name || user?.email || 'User'}
          webSearchEnabled={webSearchEnabled}
          onToggleWebSearch={() => setWebSearchEnabled((prev) => !prev)}
        />

        <ChatContainer
          messages={messages}
          isLoading={isLoading}
          apiStatus={apiStatus}
          apiModel={apiModel}
          isSessionMode={isSessionMode}
          onEditPrompt={handleRequestEditPrompt}
          onRegenerateResponse={handleRegenerateResponse}
          onSetAiVersion={handleSetAiVersion}
        />

        <InputArea
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          disabled={isLoading}
          apiStatus={apiStatus}
          isSessionMode={isSessionMode}
          activeEditMessageIndex={activeEditMessageIndex}
          onCancelEditPrompt={() => setActiveEditMessageIndex(null)}
        />
      </div>

      <GeneralSettingsModal
        open={showSettingsModal}
        user={user}
        selectedTheme={selectedTheme}
        onThemeChange={setSelectedTheme}
        profileName={profileName}
        onProfileNameChange={setProfileName}
        profileBio={profileBio}
        onProfileBioChange={setProfileBio}
        profileAvatar={profileAvatar}
        onProfileAvatarChange={setProfileAvatar}
        onAvatarFileSelect={handleAvatarFileSelect}
        saveError={settingsSaveError}
        onClose={() => setShowSettingsModal(false)}
        onSave={handleSaveGeneralSettings}
        saving={savingSettings}
      />
    </div>
  );
};

const DashboardRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="p-6 text-white">Loading...</div>;
  }

  return (
    <ProtectedRoute isAllowed={isAuthenticated}>
      <ChatPage />
    </ProtectedRoute>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <ChatProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/forgot-password/*" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/verify-email/:token" element={<VerifyEmail />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/dashboard" element={<DashboardRoute />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ChatProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
