import { useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/chat/Header';
import SessionHeader from './components/chat/SessionHeader';
import ChatContainer from './components/chat/ChatContainer';
import InputArea from './components/chat/InputArea';
import ChatSidebar from './components/chat/ChatSidebar';
import SessionSidebar from './components/chat/SessionSidebar';
import SettingsModal from './components/settings/SettingsModal';
import chatStorage from './services/chatStorageFactory';
import apiService from './services/apiService';
import { BrowserRouter, HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import LandingPage from './components/landing/LandingPage';
import ExperimentalLanding from './pages/ExperimentalLanding';
import PremiumTest from './pages/PremiumTest';
import DocsPage from './pages/DocsPage';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import ForgotPassword from './components/auth/ForgotPassword';
import ResetPassword from './components/auth/ResetPassword';
import VerifyEmail from './components/auth/VerifyEmail';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { isElectronDesktopRuntime } from './utils/runtime';
import { safeLocalStorageGet, safeLocalStorageSet } from './utils/safeStorage';
import { persistTheme, readStoredTheme } from './utils/theme';
import { getApiErrorMessage } from './utils/apiErrors';
import { saveFileToStorage } from './utils/savedFiles';
import { Check, Copy, Eye, Github, Globe, KeyRound, Link2, Linkedin, Lock, Plus, Settings2, Share2, Sparkles, UserRound, X } from 'lucide-react';

const API_CONFIG = {
  MODEL: 'llama-3.3-70b-versatile'
};

const createMessageId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
const createSessionId = () =>
  `s-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const USER_CACHE_KEY = 'lexachat-user-cache';
const SHARE_OWNER_STORAGE_KEY = 'lexachat-share-owner-keys';
let pdfRuntimeLoader = null;

const loadPdfRuntime = async () => {
  if (!pdfRuntimeLoader) {
    pdfRuntimeLoader = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    ]).then(([pdfjs, workerModule]) => {
      pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
      return pdfjs;
    });
  }

  return pdfRuntimeLoader;
};

const readCachedUserKey = () => {
  try {
    const cached = safeLocalStorageGet(USER_CACHE_KEY, '');
    if (!cached) return '';
    const parsed = JSON.parse(cached);
    const value = parsed?._id || parsed?.email;
    return typeof value === 'string' && value.trim() ? value : '';
  } catch {
    return '';
  }
};

const readShareOwnerKeys = () => {
  try {
    const raw = safeLocalStorageGet(SHARE_OWNER_STORAGE_KEY, '{}');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

const normalizeShareSecretKey = (value = '') => {
  const raw = String(value).trim().toUpperCase();
  const compact = raw.replace(/[^A-Z0-9]/g, '');

  if (compact.length === 6) {
    return `LC-${compact.slice(0, 3)}-${compact.slice(3)}`;
  }

  if (compact.startsWith('LC') && compact.length === 8) {
    const body = compact.slice(2);
    return `LC-${body.slice(0, 3)}-${body.slice(3)}`;
  }

  return raw;
};

const getShareOwnerKey = (secretKey) => {
  const normalizedKey = normalizeShareSecretKey(secretKey);
  if (!normalizedKey) return '';
  return readShareOwnerKeys()[normalizedKey] || '';
};

const rememberShareOwnerKey = (secretKey, ownerKey) => {
  const normalizedKey = normalizeShareSecretKey(secretKey);
  if (!normalizedKey || !ownerKey) return;
  const ownerKeys = readShareOwnerKeys();
  ownerKeys[normalizedKey] = ownerKey;
  safeLocalStorageSet(SHARE_OWNER_STORAGE_KEY, JSON.stringify(ownerKeys));
};

const toServerMessageShape = (message = {}) => ({
  id: message.id || '',
  text: typeof message.text === 'string' ? message.text : '',
  sender: message.sender === 'user' ? 'user' : 'ai',
  timestamp: message.timestamp || new Date().toISOString(),
  activeVersion: Number.isFinite(message.activeVersion) ? message.activeVersion : 0,
  versions: Array.isArray(message.versions) ? message.versions : [],
  formatHint: message.formatHint || '',
  parentUserMessageId: message.parentUserMessageId || '',
  feedback: message.feedback || '',
  reported: Boolean(message.reported),
  reportReason: message.reportReason || '',
  reportComment: message.reportComment || ''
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
  const prompt = typeof text === 'string' ? text.toLowerCase() : '';
  return /\b(generate|create|make|draw|paint|render|design|produce|illustrate)\b[\s\S]{0,30}\b(image|picture|photo|illustration|art|artwork|painting|portrait|poster|wallpaper|icon|logo|banner|thumbnail)\b/i.test(prompt) ||
    /\b(image|picture|photo|illustration)\b[\s\S]{0,20}\b(of|for|about|showing|depicting|featuring)\b/i.test(prompt);
};

const extractImagePrompt = (text = '') => {
  if (!text) return text;
  // Remove the "generate image of" type prefix to get the actual description
  return text
    .replace(/^(please\s+)?(generate|create|make|draw|paint|render|design|produce|illustrate)\s+(an?\s+)?(image|picture|photo|illustration|art|artwork|painting|portrait|poster)\s+(of|for|about|showing|depicting|featuring)?\s*/i, '')
    .trim() || text;
};

const buildImageUrl = (prompt, options = {}) => {
  const { width = 1024, height = 1024, model = 'flux', seed = Date.now() } = options;
  const encodedPrompt = encodeURIComponent(prompt + ', masterpiece, best quality, highly detailed, sharp focus, professional');
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?model=${model}&width=${width}&height=${height}&seed=${seed}&nologo=true&enhance=true&safe=true`;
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
    formatHint: message.formatHint || '',
    feedback: message.feedback || '',
    reported: Boolean(message.reported),
    reportReason: message.reportReason || '',
    reportComment: message.reportComment || ''
  };
};

const normalizeMessages = (messages = []) =>
  (Array.isArray(messages) ? messages : []).map(normalizeMessage);

const normalizeMemorySettings = (memory = {}) => ({
  preferredName: typeof memory?.preferredName === 'string' ? memory.preferredName : '',
  responseTone: typeof memory?.responseTone === 'string' ? memory.responseTone : '',
  customPrompt: typeof memory?.customPrompt === 'string' ? memory.customPrompt : '',
  savedMemories: Array.isArray(memory?.savedMemories)
    ? memory.savedMemories.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim())
    : []
});

const parseSavedMemoriesInput = (value = '') =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 25);

const formatSavedMemoriesInput = (items = []) =>
  (Array.isArray(items) ? items : []).filter(Boolean).join('\n');

const REMEMBER_PATTERNS = [
  /^(?:please\s+)?remember\s+(?:this|that)?[\s,:-]*(.+)$/i,
  /^(?:please\s+)?save\s+(?:this|that)?\s*(?:in|to)\s+(?:your\s+)?memory[\s,:-]*(.+)$/i,
  /^(?:please\s+)?store\s+(?:this|that)?\s*(?:in|to)\s+(?:your\s+)?memory[\s,:-]*(.+)$/i
];

const extractRememberContent = (text = '') => {
  const normalized = typeof text === 'string' ? text.trim() : '';
  if (!normalized) return '';

  for (const pattern of REMEMBER_PATTERNS) {
    const match = normalized.match(pattern);
    if (match?.[1]) {
      return match[1].trim();
    }
  }

  return '';
};

const mergeSavedMemories = (existing = [], nextItem = '') => {
  const normalizedExisting = Array.isArray(existing)
    ? existing.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim())
    : [];
  const candidate = typeof nextItem === 'string' ? nextItem.trim() : '';
  if (!candidate) return normalizedExisting;

  const withoutDuplicate = normalizedExisting.filter((item) => item.toLowerCase() !== candidate.toLowerCase());
  return [candidate, ...withoutDuplicate].slice(0, 25);
};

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

const ChatShareModal = ({
  open,
  mode,
  sessionName,
  messageCount,
  shareAccess,
  onShareAccessChange,
  sharedChat,
  shareError,
  joiningKey,
  onJoiningKeyChange,
  isSaving,
  onCreateOrUpdate,
  onJoin,
  onLeaveShared,
  onClose
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  if (!open) return null;

  const shareUrl = sharedChat?.secretKey
    ? `${window.location.origin}/chat?mode=${mode}&share=${encodeURIComponent(sharedChat.secretKey)}`
    : '';

  const copyValue = async (value) => {
    if (!value) return;
    await navigator.clipboard?.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="fixed inset-0 z-[75] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 font-sans">
      <div className="relative w-full max-w-md bg-[#121212] border border-white/10 rounded-2xl shadow-2xl p-6">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          aria-label="Close share dialog"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="pr-6">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-300">
            <Link2 className="w-4 h-4" /> Share this chat
          </div>
          <p className="mt-1 text-xs text-gray-500 truncate">{sessionName} · {messageCount} messages</p>
        </div>

        <div className="mt-5 grid gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onShareAccessChange('view')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-xl border transition-colors ${
                shareAccess === 'view' ? 'bg-white/10 border-white/20 text-white' : 'bg-transparent border-transparent text-gray-400 hover:text-white'
              }`}
            >
              <Eye className="w-4 h-4" />
              View only
            </button>
            <button
              type="button"
              onClick={() => onShareAccessChange('chat')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-xl border transition-colors ${
                shareAccess === 'chat' ? 'bg-white/10 border-white/20 text-white' : 'bg-transparent border-transparent text-gray-400 hover:text-white'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              Can chat
            </button>
          </div>

          {(!sharedChat?.secretKey || sharedChat?.isOwner) && (
            <button
              type="button"
              onClick={onCreateOrUpdate}
              disabled={isSaving || messageCount === 0}
              className="w-full py-2.5 bg-[#E5E5E5] text-[#121212] hover:bg-white text-sm font-semibold rounded-xl transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {sharedChat?.isOwner ? 'Update shared link' : 'Generate share link'}
            </button>
          )}

          {sharedChat?.secretKey && (
            <div className="rounded-xl border border-white/10 bg-[#0A0A0A] p-3 space-y-2">
              <p className="text-xs text-gray-500">Secret key</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 min-w-0 bg-transparent text-sm text-gray-300 truncate">
                  {sharedChat.secretKey}
                </code>
                <button
                  type="button"
                  onClick={() => copyValue(sharedChat.secretKey)}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg transition-colors"
                  title="Copy secret key"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              {shareUrl && (
                <div className="pt-2 border-t border-white/10 flex items-center gap-2">
                  <input 
                    type="text" 
                    readOnly 
                    value={shareUrl} 
                    className="flex-1 bg-transparent text-xs text-gray-400 truncate focus:outline-none" 
                  />
                  <button
                    type="button"
                    onClick={() => copyValue(shareUrl)}
                    className="px-3 py-1.5 bg-white text-black text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="rounded-xl border border-white/10 bg-[#0A0A0A] p-3">
            <p className="text-xs text-gray-500 mb-2">Join with a secret key</p>
            <div className="flex gap-2">
              <input
                value={joiningKey}
                onChange={(event) => onJoiningKeyChange(event.target.value)}
                placeholder="LC-ABC-123"
                className="flex-1 rounded-lg border border-white/10 bg-[#121212] px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={onJoin}
                disabled={isSaving || !joiningKey.trim()}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-lg disabled:opacity-40 transition-colors"
              >
                Join
              </button>
            </div>
          </div>

          {sharedChat?.secretKey && !sharedChat.isOwner && (
            <div className="rounded-xl border border-white/10 bg-[#0A0A0A] p-3 text-xs text-gray-400 flex items-center gap-2">
              <Lock className="w-4 h-4 text-gray-400" />
              {sharedChat.access === 'chat' ? 'You can chat in this shared session.' : 'This shared session is view only.'}
            </div>
          )}

          {sharedChat?.secretKey && (
            <button
              type="button"
              onClick={onLeaveShared}
              className="w-full py-2 bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-medium rounded-xl hover:bg-red-500/20 transition-colors"
            >
              Leave shared chat
            </button>
          )}

          {shareError && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {shareError}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const GeneralSettingsModal = ({
  open,
  user,
  isSessionMode,
  selectedTheme,
  onThemeChange,
  profileName,
  onProfileNameChange,
  profileEmail,
  profilePhone,
  onProfilePhoneChange,
  profileAvatar,
  onProfileAvatarChange,
  onAvatarFileSelect,
  portfolioLink,
  onPortfolioLinkChange,
  showPortfolioBadge,
  onTogglePortfolioBadge,
  linkedinLink,
  onLinkedinLinkChange,
  showLinkedinBadge,
  onToggleLinkedinBadge,
  githubLink,
  onGithubLinkChange,
  showGithubBadge,
  onToggleGithubBadge,
  memoryPreferredName,
  onMemoryPreferredNameChange,
  memoryResponseTone,
  onMemoryResponseToneChange,
  memoryCustomPrompt,
  onMemoryCustomPromptChange,
  savedMemoriesText,
  onSavedMemoriesTextChange,
  saveError,
  onClose,
  onSave,
  saving,
  onLogout,
  loggingOut
}) => {
  const themes = [
    { id: 'cyber', label: 'Default' },
    { id: 'dark', label: 'Dark' },
    { id: 'light', label: 'Light' }
  ];
  const tabs = [
    { id: 'general', label: 'General', icon: Settings2 },
    { id: 'account', label: 'Account', icon: Link2 },
    { id: 'personalization', label: 'Personalization', icon: Sparkles }
  ];
  const profileLinks = [
    { id: 'portfolio', href: portfolioLink, active: showPortfolioBadge, icon: Globe, label: 'Portfolio' },
    { id: 'linkedin', href: linkedinLink, active: showLinkedinBadge, icon: Linkedin, label: 'LinkedIn' },
    { id: 'github', href: githubLink, active: showGithubBadge, icon: Github, label: 'GitHub' }
  ].filter((item) => item.active && item.href);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    if (open) {
      setActiveTab('general');
    }
  }, [open]);

  if (!open) return null;

  const panelTitle =
    activeTab === 'general'
      ? 'General'
      : activeTab === 'account'
        ? 'Account'
        : 'Personalization';

  return (
    <div className="fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-hidden">
      <div className="relative w-full max-w-[min(100vw-1.5rem,26rem)] sm:max-w-2xl md:max-w-5xl max-h-[88dvh] sm:max-h-[90dvh] overflow-hidden rounded-[26px] md:rounded-[28px] border border-electric-cyan/20 bg-[radial-gradient(circle_at_top,_rgba(0,229,255,0.12),_transparent_30%),linear-gradient(180deg,rgba(9,16,30,0.98),rgba(5,11,20,0.96))] shadow-[0_0_55px_rgba(0,229,255,0.16)] animate-soft-rise">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-20 w-10 h-10 rounded-2xl border border-white/10 bg-black/20 text-gray-300 flex items-center justify-center hover:text-white hover:border-electric-cyan/30 md:right-4 md:top-4"
          aria-label="Close settings"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex h-full max-h-[88dvh] sm:max-h-[90dvh] flex-col md:flex-row">
          <div className="w-full md:w-80 shrink-0 border-b md:border-b-0 md:border-r border-white/10 bg-primary-bg/60 p-4 sm:p-5 md:p-6">
            <div className="mb-4 md:mb-6 pr-12 md:pr-14">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] uppercase tracking-[0.24em] text-electric-cyan">LexaChat Settings</p>
                <span className="text-[10px] uppercase tracking-[0.16em] px-2 py-1 rounded-full border border-electric-cyan/30 text-electric-cyan/90 bg-electric-cyan/10">
                  FuncLexa
                </span>
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-3xl border border-white/10 bg-white/5 px-3 py-3">
                <div className="w-12 h-12 rounded-2xl overflow-hidden border border-electric-cyan/30 bg-card-bg/60 flex items-center justify-center">
                  {profileAvatar ? (
                    <img src={profileAvatar} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm text-electric-cyan font-semibold">
                      {(profileName || user?.name || 'U').trim().charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">{profileName || user?.name || 'User'}</p>
                  <p className="text-xs text-gray-400 truncate">{profileEmail || user?.email || 'Session settings'}</p>
                </div>
                {profileLinks.length > 0 ? (
                  <div className="flex items-center gap-1.5">
                    {profileLinks.map((item) => {
                      const Icon = item.icon;
                      return (
                        <a
                          key={item.id}
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          className="w-8 h-8 rounded-xl border border-electric-cyan/30 bg-electric-cyan/10 text-electric-cyan flex items-center justify-center hover:bg-electric-cyan/20 transition-colors"
                          title={item.label}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </a>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 md:flex md:flex-col md:gap-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-w-0 md:w-full flex items-center justify-center md:justify-start gap-2 md:gap-3 rounded-2xl px-2.5 md:px-3 py-3 text-center md:text-left transition-all ${
                      activeTab === tab.id
                        ? 'bg-electric-cyan/12 text-white border border-electric-cyan/30 shadow-[0_10px_30px_-20px_rgba(0,229,255,0.8)]'
                        : 'text-gray-400 border border-transparent hover:bg-white/5 hover:text-gray-200'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-electric-cyan' : 'text-gray-500'}`} />
                    <span className="text-xs sm:text-sm font-medium truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 md:mt-5 rounded-3xl border border-white/10 bg-card-bg/40 p-3.5">
              <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Mode</p>
              <p className="text-sm text-white mt-2">{isSessionMode ? 'Session Mode Active' : 'Local Mode Active'}</p>
              <p className="text-xs text-gray-400 mt-1">
                {isSessionMode
                  ? 'Cloud-synced settings and memory are available.'
                  : 'Sign in to unlock account links and persistent memory.'}
              </p>
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col">
            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-5 sm:px-6 md:px-7 md:py-7 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="mb-5 md:mb-7 pr-12 md:pr-16">
              <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">{panelTitle}</h2>
              <p className="text-sm text-gray-400 mt-2 max-w-2xl">
                {activeTab === 'general'
                  ? 'Manage your core profile, theme, and basic contact details.'
                  : activeTab === 'account'
                    ? 'Save your public portfolio and social links for your LexaChat account.'
                    : 'Control how LexaChat remembers and responds to you in Session Mode.'}
              </p>
            </div>

            {activeTab === 'general' ? (
              <div className="space-y-5">
                <div className="rounded-[26px] border border-white/10 bg-card-bg/40 p-4 sm:p-5 md:p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <UserRound className="w-4 h-4 text-electric-cyan" />
                    <p className="text-sm font-medium text-white">Profile</p>
                  </div>

                  <div className="grid gap-5 lg:grid-cols-[148px_minmax(0,1fr)]">
                    <div className="flex flex-col items-center lg:items-start gap-3">
                      <div className="w-24 h-24 rounded-3xl overflow-hidden border border-electric-cyan/30 bg-card-bg/60 flex items-center justify-center">
                        {profileAvatar ? (
                          <img src={profileAvatar} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-2xl text-electric-cyan font-semibold">
                            {(profileName || user?.name || 'U').trim().charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <label className="w-full px-3 py-2 text-xs text-center rounded-xl border border-electric-cyan/30 text-electric-cyan cursor-pointer hover:bg-electric-cyan/10">
                        Upload Avatar
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={onAvatarFileSelect}
                        />
                      </label>
                      {profileLinks.length > 0 ? (
                        <div className="w-full flex flex-wrap items-center justify-center lg:justify-start gap-2">
                          {profileLinks.map((item) => {
                            const Icon = item.icon;
                            return (
                              <a
                                key={`${item.id}-general`}
                                href={item.href}
                                target="_blank"
                                rel="noreferrer"
                                className="w-10 h-10 rounded-2xl border border-electric-cyan/30 bg-electric-cyan/10 text-electric-cyan flex items-center justify-center hover:bg-electric-cyan/20 transition-colors"
                                title={item.label}
                              >
                                <Icon className="w-4 h-4" />
                              </a>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-sm text-gray-300 block mb-2">Name</label>
                        <input
                          type="text"
                          value={profileName}
                          onChange={(e) => onProfileNameChange(e.target.value)}
                          placeholder="Your name"
                          className="w-full bg-card-bg/60 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-200 outline-none focus:border-electric-cyan/40"
                        />
                      </div>

                      <div>
                        <label className="text-sm text-gray-300 block mb-2">Email</label>
                        <input
                          type="email"
                          value={profileEmail}
                          readOnly
                          className="w-full bg-card-bg/40 border border-gray-800 rounded-xl px-3 py-2.5 text-sm text-gray-400 outline-none cursor-not-allowed"
                        />
                      </div>

                      <div>
                        <label className="text-sm text-gray-300 block mb-2">Phone Number</label>
                        <input
                          type="tel"
                          value={profilePhone}
                          onChange={(e) => onProfilePhoneChange(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full bg-card-bg/60 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-200 outline-none focus:border-electric-cyan/40"
                        />
                      </div>

                      <div>
                        <label className="text-sm text-gray-300 block mb-2">Avatar URL</label>
                        <input
                          type="url"
                          value={profileAvatar}
                          onChange={(e) => onProfileAvatarChange(e.target.value)}
                          placeholder="https://..."
                          className="w-full bg-card-bg/60 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-200 outline-none focus:border-electric-cyan/40"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[26px] border border-white/10 bg-card-bg/40 p-4 sm:p-5 md:p-6">
                  <p className="text-sm font-medium text-white mb-4">Theme</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {themes.map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => onThemeChange(theme.id)}
                        className={`px-4 py-3 rounded-2xl border text-sm transition-all ${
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
              </div>
            ) : null}

            {activeTab === 'account' ? (
              <div className="rounded-[26px] border border-white/10 bg-card-bg/40 p-4 sm:p-5 md:p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Link2 className="w-4 h-4 text-electric-cyan" />
                  <p className="text-sm font-medium text-white">Public Links</p>
                </div>

                {isSessionMode ? (
                  <div className="grid gap-4">
                    <div>
                      <label className="text-sm text-gray-300 block mb-2">Portfolio</label>
                      <div className="grid grid-cols-[44px_minmax(0,1fr)_44px] gap-2">
                        <button
                          type="button"
                          className="w-11 h-11 shrink-0 rounded-xl border border-electric-cyan/30 bg-electric-cyan/10 text-electric-cyan flex items-center justify-center"
                          title="Portfolio"
                        >
                          <Globe className="w-4 h-4" />
                        </button>
                        <input
                          type="url"
                          value={portfolioLink}
                          onChange={(e) => onPortfolioLinkChange(e.target.value)}
                          placeholder="https://yourportfolio.com"
                          className="flex-1 min-w-0 bg-card-bg/60 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-200 outline-none focus:border-electric-cyan/40"
                        />
                        <button
                          type="button"
                          onClick={onTogglePortfolioBadge}
                          disabled={!portfolioLink}
                          className={`w-11 h-11 shrink-0 rounded-xl border flex items-center justify-center transition-colors ${
                            showPortfolioBadge
                              ? 'border-neon-green/40 bg-neon-green/10 text-neon-green'
                              : 'border-gray-700 bg-card-bg/60 text-gray-400 hover:border-electric-cyan/30 hover:text-electric-cyan'
                          } disabled:opacity-40 disabled:cursor-not-allowed`}
                          title={showPortfolioBadge ? 'Hide portfolio icon from profile bar' : 'Show portfolio icon in profile bar'}
                        >
                          {showPortfolioBadge ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-gray-300 block mb-2">LinkedIn</label>
                      <div className="grid grid-cols-[44px_minmax(0,1fr)_44px] gap-2">
                        <button
                          type="button"
                          className="w-11 h-11 shrink-0 rounded-xl border border-electric-cyan/30 bg-electric-cyan/10 text-electric-cyan flex items-center justify-center"
                          title="LinkedIn"
                        >
                          <Linkedin className="w-4 h-4" />
                        </button>
                        <input
                          type="url"
                          value={linkedinLink}
                          onChange={(e) => onLinkedinLinkChange(e.target.value)}
                          placeholder="https://linkedin.com/in/username"
                          className="flex-1 min-w-0 bg-card-bg/60 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-200 outline-none focus:border-electric-cyan/40"
                        />
                        <button
                          type="button"
                          onClick={onToggleLinkedinBadge}
                          disabled={!linkedinLink}
                          className={`w-11 h-11 shrink-0 rounded-xl border flex items-center justify-center transition-colors ${
                            showLinkedinBadge
                              ? 'border-neon-green/40 bg-neon-green/10 text-neon-green'
                              : 'border-gray-700 bg-card-bg/60 text-gray-400 hover:border-electric-cyan/30 hover:text-electric-cyan'
                          } disabled:opacity-40 disabled:cursor-not-allowed`}
                          title={showLinkedinBadge ? 'Hide LinkedIn icon from profile bar' : 'Show LinkedIn icon in profile bar'}
                        >
                          {showLinkedinBadge ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-gray-300 block mb-2">GitHub</label>
                      <div className="grid grid-cols-[44px_minmax(0,1fr)_44px] gap-2">
                        <button
                          type="button"
                          className="w-11 h-11 shrink-0 rounded-xl border border-electric-cyan/30 bg-electric-cyan/10 text-electric-cyan flex items-center justify-center"
                          title="GitHub"
                        >
                          <Github className="w-4 h-4" />
                        </button>
                        <input
                          type="url"
                          value={githubLink}
                          onChange={(e) => onGithubLinkChange(e.target.value)}
                          placeholder="https://github.com/username"
                          className="flex-1 min-w-0 bg-card-bg/60 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-200 outline-none focus:border-electric-cyan/40"
                        />
                        <button
                          type="button"
                          onClick={onToggleGithubBadge}
                          disabled={!githubLink}
                          className={`w-11 h-11 shrink-0 rounded-xl border flex items-center justify-center transition-colors ${
                            showGithubBadge
                              ? 'border-neon-green/40 bg-neon-green/10 text-neon-green'
                              : 'border-gray-700 bg-card-bg/60 text-gray-400 hover:border-electric-cyan/30 hover:text-electric-cyan'
                          } disabled:opacity-40 disabled:cursor-not-allowed`}
                          title={showGithubBadge ? 'Hide GitHub icon from profile bar' : 'Show GitHub icon in profile bar'}
                        >
                          {showGithubBadge ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-gray-500">
                      Use the `+` button to add that link icon to your profile bar beside the avatar.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-primary-bg/40 p-5 text-sm text-gray-400">
                    Account links are available in Session Mode after login.
                  </div>
                )}
              </div>
            ) : null}

            {activeTab === 'personalization' ? (
              <div className="rounded-[26px] border border-electric-cyan/20 bg-electric-cyan/5 p-4 sm:p-5 md:p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-electric-cyan" />
                  <p className="text-sm font-medium text-white">LexaChat Memory</p>
                </div>

                {isSessionMode ? (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-sm text-gray-300 block mb-2">Nickname</label>
                        <input
                          type="text"
                          value={memoryPreferredName}
                          onChange={(e) => onMemoryPreferredNameChange(e.target.value)}
                          placeholder="How LexaChat should address you"
                          className="w-full bg-card-bg/60 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-200 outline-none focus:border-electric-cyan/40"
                        />
                      </div>

                      <div>
                        <label className="text-sm text-gray-300 block mb-2">Preferred tone</label>
                        <input
                          type="text"
                          value={memoryResponseTone}
                          onChange={(e) => onMemoryResponseToneChange(e.target.value)}
                          placeholder="Direct, polished, beginner-friendly"
                          className="w-full bg-card-bg/60 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-gray-200 outline-none focus:border-electric-cyan/40"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-gray-300 block mb-2">Persistent prompt</label>
                      <textarea
                        value={memoryCustomPrompt}
                        onChange={(e) => onMemoryCustomPromptChange(e.target.value)}
                        rows={4}
                        maxLength={1200}
                        placeholder="Always keep explanations practical. Prefer JavaScript examples unless I ask otherwise."
                        className="w-full bg-card-bg/60 border border-gray-700 rounded-2xl px-3 py-3 text-sm text-gray-200 outline-none focus:border-electric-cyan/40 resize-none"
                      />
                    </div>

                    <div>
                      <label className="text-sm text-gray-300 block mb-2">Saved memory data</label>
                      <textarea
                        value={savedMemoriesText}
                        onChange={(e) => onSavedMemoriesTextChange(e.target.value)}
                        rows={6}
                        placeholder={`One memory per line\nI am preparing for MERN interviews\nPrefer short answers first\nMy startup is FuncLexa`}
                        className="w-full bg-card-bg/60 border border-gray-700 rounded-2xl px-3 py-3 text-sm text-gray-200 outline-none focus:border-electric-cyan/40 resize-none"
                      />
                      <p className="mt-2 text-[11px] text-gray-500">
                        One memory per line. These entries are saved to your Session Mode account memory.
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-primary-bg/40 p-5 text-sm text-gray-400">
                    Personalization memory is only saved in Session Mode.
                  </div>
                )}
              </div>
            ) : null}

            {saveError ? (
              <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {saveError}
              </div>
            ) : null}
            </div>

            <div className="border-t border-white/10 bg-[linear-gradient(180deg,rgba(5,11,20,0.2),rgba(5,11,20,0.96))] backdrop-blur-xl px-4 py-3 sm:px-6 md:px-7 md:py-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                {isSessionMode ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    disabled={loggingOut}
                    className="order-3 sm:order-1 px-4 py-2.5 rounded-xl border border-red-500/40 text-red-300 hover:text-white hover:border-red-400 disabled:opacity-60"
                  >
                    {loggingOut ? 'Logging out...' : 'Logout'}
                  </button>
                ) : (
                  <div className="hidden sm:block" />
                )}
                <div className="order-1 sm:order-2 flex items-center gap-2 sm:ml-auto">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-gray-700 text-gray-300 hover:text-white hover:border-gray-500"
                  >
                    Later
                  </button>
                  <button
                    type="button"
                    onClick={onSave}
                    disabled={saving}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-purple text-white disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ChatPage = () => {
  const { mode, user, hasStoredToken, switchMode, updatePreferences, updateProfile, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isSessionMode = mode === 'session' && Boolean(user || hasStoredToken);
  const userMemory = useMemo(() => normalizeMemorySettings(user?.preferences?.memory), [user?.preferences?.memory]);

  const initialChatState = useMemo(() => {
    try {
      const isSession = mode === 'session' && Boolean(user || hasStoredToken);
      let initialSessions = [];
      let initialSessionId = '';

      if (isSession) {
        const userKey = user?._id || user?.email || readCachedUserKey();
        const cacheKey = userKey ? `lexachat-session-cache-${userKey}` : '';
        const currentKey = userKey ? `lexachat-current-session-${userKey}` : 'lexachat-current-session-id';
        if (cacheKey) {
          const raw = safeLocalStorageGet(cacheKey, '');
          if (raw) initialSessions = JSON.parse(raw);
        }
        initialSessionId = safeLocalStorageGet(currentKey, '');
      } else {
        initialSessions = chatStorage.getAllSessions();
        initialSessionId = chatStorage.getCurrentSession();
      }

      const active = Array.isArray(initialSessions) ? initialSessions.find((s) => s.id === initialSessionId) : null;
      return {
        sessions: Array.isArray(initialSessions) ? initialSessions : [],
        currentSessionId: active ? initialSessionId : null,
        messages: active?.messages ? normalizeMessages(active.messages) : []
      };
    } catch {
      return { sessions: [], currentSessionId: null, messages: [] };
    }
  }, [mode, user?._id, user?.email, hasStoredToken]);

  const [messages, setMessages] = useState(() => initialChatState.messages);
  const [sessions, setSessions] = useState(() => initialChatState.sessions);
  const [isLoading, setIsLoading] = useState(false);
  const [isSimpleQuery, setIsSimpleQuery] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(() => initialChatState.currentSessionId);
  const [apiStatus, setApiStatus] = useState('checking');
  const [apiModel, setApiModel] = useState('');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(() => readStoredTheme());
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [portfolioLink, setPortfolioLink] = useState('');
  const [linkedinLink, setLinkedinLink] = useState('');
  const [githubLink, setGithubLink] = useState('');
  const [showPortfolioBadge, setShowPortfolioBadge] = useState(false);
  const [showLinkedinBadge, setShowLinkedinBadge] = useState(false);
  const [showGithubBadge, setShowGithubBadge] = useState(false);
  const [memoryPreferredName, setMemoryPreferredName] = useState('');
  const [memoryResponseTone, setMemoryResponseTone] = useState('');
  const [memoryCustomPrompt, setMemoryCustomPrompt] = useState('');
  const [savedMemoriesText, setSavedMemoriesText] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [settingsSaveError, setSettingsSaveError] = useState('');
  const [activeEditMessageIndex, setActiveEditMessageIndex] = useState(null);
  const [isPerformanceMode, setIsPerformanceMode] = useState(false);
  const [webSearchEnabled, setWebSearchEnabled] = useState(() => {
    const saved = safeLocalStorageGet('lexachat-web-search-enabled', null);
    return saved === null ? true : saved === '1';
  });
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareAccess, setShareAccess] = useState('view');
  const [sharedChat, setSharedChat] = useState(null);
  const [joiningShareKey, setJoiningShareKey] = useState('');
  const [shareError, setShareError] = useState('');
  const [isShareSaving, setIsShareSaving] = useState(false);

  const currentSessionIdRef = useRef(initialChatState.currentSessionId);
  const sharedChatRef = useRef(null);
  const sharedRefreshDelayRef = useRef(3500);
  const syncBackoffUntilRef = useRef(0);
  const pendingSyncMapRef = useRef(new Map());
  const sessionCacheWriteTimerRef = useRef(null);
  const userSessionCacheKey = useMemo(() => {
    const userKey = user?._id || user?.email || readCachedUserKey();
    if (!userKey) return '';
    return `lexachat-session-cache-${userKey}`;
  }, [user?._id, user?.email]);

  const userCurrentSessionKey = useMemo(() => {
    const userKey = user?._id || user?.email || readCachedUserKey();
    if (!userKey) return 'lexachat-current-session-id';
    return `lexachat-current-session-${userKey}`;
  }, [user?._id, user?.email]);

  const getStoredActiveSessionId = () => {
    if (isSessionMode) {
      return safeLocalStorageGet(userCurrentSessionKey, '') || '';
    }
    return chatStorage.getCurrentSession() || '';
  };

  const setStoredActiveSessionId = (sessionId) => {
    if (sessionId) {
      if (isSessionMode) {
        safeLocalStorageSet(userCurrentSessionKey, sessionId);
      } else {
        chatStorage.setCurrentSession(sessionId);
      }
    } else {
      if (isSessionMode) {
        safeLocalStorageSet(userCurrentSessionKey, '');
      } else {
        chatStorage.clearCurrentSession();
      }
    }
  };
  const MAX_PDF_TEXT_CHARS = 12000;
  const sessionParticles = useMemo(
    () =>
      Array.from({ length: isPerformanceMode ? 0 : 3 }).map(() => ({
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 6}s`,
        animationDuration: `${4 + Math.random() * 5}s`
      })),
    [isPerformanceMode]
  );

  useEffect(() => {
    currentSessionIdRef.current = currentSessionId;
  }, [currentSessionId]);

  useEffect(() => {
    sharedChatRef.current = sharedChat;
  }, [sharedChat]);

  useEffect(() => {
    safeLocalStorageSet('lexachat-web-search-enabled', webSearchEnabled ? '1' : '0');
  }, [webSearchEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const mediaReducedData = window.matchMedia?.('(prefers-reduced-data: reduce)');

    const updatePerformanceMode = () => {
      const lowMemory = Number(window.navigator?.deviceMemory || 0) > 0
        ? Number(window.navigator.deviceMemory) <= 8
        : false;
      const midCpu = Number(window.navigator?.hardwareConcurrency || 0) > 0
        ? Number(window.navigator.hardwareConcurrency) <= 8
        : false;
      const laptopSizedViewport = window.innerWidth <= 1536;
      const enabled = Boolean(
        mediaReducedMotion?.matches ||
        mediaReducedData?.matches ||
        lowMemory ||
        midCpu ||
        laptopSizedViewport
      );

      setIsPerformanceMode(enabled);
      document.documentElement.classList.toggle('performance-safe', enabled);
    };

    updatePerformanceMode();
    mediaReducedMotion?.addEventListener?.('change', updatePerformanceMode);
    mediaReducedData?.addEventListener?.('change', updatePerformanceMode);
    window.addEventListener('resize', updatePerformanceMode);

    return () => {
      mediaReducedMotion?.removeEventListener?.('change', updatePerformanceMode);
      mediaReducedData?.removeEventListener?.('change', updatePerformanceMode);
      window.removeEventListener('resize', updatePerformanceMode);
      document.documentElement.classList.remove('performance-safe');
    };
  }, []);

  useEffect(() => {
    setProfileName(user?.name || '');
    setProfilePhone(user?.phone || '');
    setProfileAvatar(user?.avatar || '');
    setPortfolioLink(user?.links?.portfolio || '');
    setLinkedinLink(user?.links?.linkedin || '');
    setGithubLink(user?.links?.github || '');
    setShowPortfolioBadge(Boolean(user?.linkBadges?.portfolio));
    setShowLinkedinBadge(Boolean(user?.linkBadges?.linkedin));
    setShowGithubBadge(Boolean(user?.linkBadges?.github));
  }, [
    user?.name,
    user?.phone,
    user?.avatar,
    user?.links?.portfolio,
    user?.links?.linkedin,
    user?.links?.github,
    user?.linkBadges?.portfolio,
    user?.linkBadges?.linkedin,
    user?.linkBadges?.github
  ]);

  useEffect(() => {
    setMemoryPreferredName(userMemory.preferredName);
    setMemoryResponseTone(userMemory.responseTone);
    setMemoryCustomPrompt(userMemory.customPrompt);
    setSavedMemoriesText(formatSavedMemoriesInput(userMemory.savedMemories));
  }, [userMemory]);

  useEffect(() => {
    const syncThemeFromStorage = () => {
      setSelectedTheme(readStoredTheme());
    };

    window.addEventListener('storage', syncThemeFromStorage);
    window.addEventListener('lexachat-theme-change', syncThemeFromStorage);
    return () => {
      window.removeEventListener('storage', syncThemeFromStorage);
      window.removeEventListener('lexachat-theme-change', syncThemeFromStorage);
    };
  }, []);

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

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const requestedMode = params.get('mode');
    if (requestedMode !== 'local' && requestedMode !== 'session') return;
    if (requestedMode === mode) return;

    if (requestedMode === 'session') {
      if (user || hasStoredToken) {
        switchMode('session');
      }
      return;
    }

    switchMode('local');
  }, [location.search, mode, user, hasStoredToken, switchMode]);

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

  const mapSharedChatToSession = (chat) => ({
    id: `share-${chat.secretKey}`,
    name: chat.name || 'Shared Chat',
    messages: normalizeMessages(chat.messages || []),
    createdAt: chat.createdAt || new Date().toISOString(),
    updatedAt: chat.updatedAt || new Date().toISOString(),
    lastMessage: chat.metadata?.lastMessage || '',
    shared: {
      secretKey: chat.secretKey,
      access: chat.access,
      isOwner: Boolean(chat.isOwner)
    }
  });

  const saveSharedChatLocalMirror = (session) => {
    if (isSessionMode || !session?.id) return;

    chatStorage.saveSession({
      ...session,
      updatedAt: session.updatedAt || new Date().toISOString(),
      lastMessage: session.lastMessage || session.messages?.at(-1)?.text?.slice(0, 50) || ''
    });
    chatStorage.setCurrentSession(session.id);
  };

  const applySharedChat = (chat, shouldNavigate = true) => {
    const normalized = {
      ...chat,
      secretKey: chat.secretKey,
      access: chat.access === 'chat' ? 'chat' : 'view',
      messages: normalizeMessages(chat.messages || []),
      isOwner: Boolean(chat.isOwner),
      canChat: Boolean(chat.canChat)
    };
    const session = mapSharedChatToSession(normalized);

    setSharedChat(normalized);
    setShareAccess(normalized.access);
    setMessages(session.messages);
    setSessions([session]);
    setCurrentSessionId(session.id);
    currentSessionIdRef.current = session.id;
    saveSharedChatLocalMirror(session);

    if (normalized.ownerKey) {
      rememberShareOwnerKey(normalized.secretKey, normalized.ownerKey);
    }

    if (shouldNavigate) {
      const params = new URLSearchParams(location.search);
      params.set('mode', isSessionMode ? 'session' : 'local');
      params.set('share', normalized.secretKey);
      navigate(`/chat?${params.toString()}`, { replace: true });
    }
  };

  const loadSharedChatByKey = async (secretKey, shouldNavigate = true) => {
    const normalizedKey = normalizeShareSecretKey(secretKey);
    if (!normalizedKey) return null;

    const ownerKey = getShareOwnerKey(normalizedKey);
    const response = await apiService.get(
      `/chats/share/${encodeURIComponent(normalizedKey)}${ownerKey ? `?ownerKey=${encodeURIComponent(ownerKey)}` : ''}`
    );
    const chat = response.data?.data;
    if (!chat?.secretKey) {
      throw new Error('Shared chat not found.');
    }

    const currentSharedChat = sharedChatRef.current;
    if (
      !shouldNavigate &&
      currentSharedChat?.secretKey === chat.secretKey &&
      currentSharedChat?.updatedAt === chat.updatedAt &&
      currentSharedChat?.access === chat.access
    ) {
      return chat;
    }

    applySharedChat(chat, shouldNavigate);
    return chat;
  };

  const loadSessionCache = () => {
    if (!userSessionCacheKey) return [];

    try {
      const raw = safeLocalStorageGet(userSessionCacheKey, '');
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
      safeLocalStorageSet(userSessionCacheKey, JSON.stringify(nextSessions));
    } catch {
      // Ignore quota errors.
    }
  };

  const pullSessionsFromServer = async (retries = 0) => {
    if (!isSessionMode || !user) return [];

    let lastError = null;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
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
        lastError = error;
        const status = error?.response?.status;
        if (status === 401 || status === 403) {
          console.warn('Cannot pull sessions from server: not authorized (401/403).');
          break;
        }
        if (attempt < retries) {
          await wait((attempt + 1) * 2000);
        }
      }
    }

    console.error('Failed loading sessions from server:', lastError);
    return [];
  };

  const loadLocalSessions = () => {
    const localSessions = chatStorage.getAllSessions();
    setSessions(localSessions);
    return localSessions;
  };

  useEffect(() => {
    const init = async () => {
      checkApiStatus();
      const shareKey = new URLSearchParams(location.search).get('share');
      if (shareKey) {
        try {
          await loadSharedChatByKey(shareKey, false);
        } catch (error) {
          setShareError(error?.response?.data?.message || error?.message || 'Unable to open shared chat.');
        }
        return;
      }

      setSharedChat(null);

      if (isSessionMode) {
        const cachedSessions = loadSessionCache();
        if (cachedSessions.length > 0) {
          setSessions(cachedSessions);
        }

        const savedSessionId = getStoredActiveSessionId();
        if (savedSessionId) {
          const active = cachedSessions.find((item) => item.id === savedSessionId);
          if (active) {
            setCurrentSessionId(savedSessionId);
            currentSessionIdRef.current = savedSessionId;
            setMessages(normalizeMessages(active.messages || []));
          }
        }

        // Pull fresh sessions from server asynchronously in the background (does not block UI!)
        if (user) {
          void pullSessionsFromServer(1).then((pulled) => {
            if (pulled && pulled.length > 0) {
              const currentActiveId = currentSessionIdRef.current || savedSessionId;
              if (currentActiveId) {
                const activeUpdated = pulled.find((item) => item.id === currentActiveId);
                if (activeUpdated) {
                  setMessages(normalizeMessages(activeUpdated.messages || []));
                }
              }
            }
          });
        }
        return;
      }

      const localSessions = loadLocalSessions();
      const savedSessionId = getStoredActiveSessionId();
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
  }, [isSessionMode, location.search, user]);

  useEffect(() => {
    if (!isSessionMode || !user || sharedChatRef.current) return;

    const intervalId = window.setInterval(() => {
      void pullSessionsFromServer(1);
    }, 30000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isSessionMode, user]);

  useEffect(() => {
    if (!sharedChat?.secretKey) return;

    let timeoutId = null;
    let cancelled = false;

    const refreshSharedChat = async () => {
      try {
        const latest = await loadSharedChatByKey(sharedChat.secretKey, false);
        if (!latest) return;
        sharedRefreshDelayRef.current = document.visibilityState === 'visible' ? 3500 : 12000;
        setShareError('');
      } catch (error) {
        sharedRefreshDelayRef.current = Math.min(sharedRefreshDelayRef.current + 2500, 15000);
        console.error('Failed refreshing shared chat:', error);
      }
    };

    const scheduleRefresh = () => {
      if (cancelled) return;
      timeoutId = window.setTimeout(async () => {
        await refreshSharedChat();
        scheduleRefresh();
      }, sharedRefreshDelayRef.current);
    };

    const refreshNow = () => {
      window.clearTimeout(timeoutId);
      void refreshSharedChat().finally(scheduleRefresh);
    };

    scheduleRefresh();
    window.addEventListener('focus', refreshNow);
    window.addEventListener('online', refreshNow);
    document.addEventListener('visibilitychange', refreshNow);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      window.removeEventListener('focus', refreshNow);
      window.removeEventListener('online', refreshNow);
      document.removeEventListener('visibilitychange', refreshNow);
    };
  }, [sharedChat?.secretKey]);

  useEffect(() => {
    if (!isSessionMode || sharedChatRef.current) return;
    if (sessionCacheWriteTimerRef.current) {
      window.clearTimeout(sessionCacheWriteTimerRef.current);
    }
    sessionCacheWriteTimerRef.current = window.setTimeout(() => {
      saveSessionCache(sessions);
    }, 700);

    return () => {
      if (sessionCacheWriteTimerRef.current) {
        window.clearTimeout(sessionCacheWriteTimerRef.current);
      }
    };
  }, [isSessionMode, sessions, userSessionCacheKey]);

  const syncSessionToServer = async (session) => {
    if (!isSessionMode || !user || !session?.id) return null;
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
      if (status === 401 || status === 403) {
        // Stop retrying unauthorized/forbidden sessions
        pendingSyncMapRef.current.delete(session.id);
        syncBackoffUntilRef.current = Date.now() + 60000;
        console.warn('Session sync paused: unauthorized or forbidden (401/403).');
        return null;
      }

      if (status >= 500) {
        syncBackoffUntilRef.current = Date.now() + 30000;
      } else {
        syncBackoffUntilRef.current = Date.now() + 15000;
      }
      pendingSyncMapRef.current.set(session.id, session);
      console.error('Failed syncing session to MongoDB:', status || error?.message || error);
      return null;
    }
  };

  const syncSharedChatToServer = async (session, nextAccess = shareAccess) => {
    const activeSharedChat = sharedChatRef.current;
    if (!activeSharedChat?.secretKey || !session?.id) return null;

    const ownerKey = getShareOwnerKey(activeSharedChat.secretKey);
    const response = await apiService.put(`/chats/share/${encodeURIComponent(activeSharedChat.secretKey)}`, {
      ownerKey,
      name: session.name,
      access: nextAccess,
      messages: Array.isArray(session.messages) ? session.messages : []
    });

    const saved = response.data?.data;
    if (saved?.secretKey) {
      applySharedChat(saved, false);
    }

    return saved;
  };

  useEffect(() => {
    if (!isSessionMode || !user || sharedChatRef.current) return;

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
    }, 15000);

    const handleOnline = () => {
      void flushPending();
    };
    window.addEventListener('online', handleOnline);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
    };
  }, [isSessionMode, user]);

  const loadSession = (sessionId, sourceSessions = sessions) => {
    const session = sourceSessions.find((item) => item.id === sessionId);
    if (!session) return;

    setMessages(normalizeMessages(session.messages || []));
    setCurrentSessionId(sessionId);
    currentSessionIdRef.current = sessionId;
    setStoredActiveSessionId(sessionId);
  };

  const startNewChat = () => {
    setMessages([]);
    setCurrentSessionId(null);
    currentSessionIdRef.current = null;
    setActiveEditMessageIndex(null);
    setStoredActiveSessionId('');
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
    // Avoid recreating all message objects on every send/regenerate.
    // Internal message state is already normalized before this point.
    const normalizedNewMessages = Array.isArray(newMessages) ? newMessages : normalizeMessages(newMessages);
    const activeSessionId = currentSessionIdRef.current;
    const activeSharedChat = sharedChatRef.current;

    if (activeSharedChat?.secretKey) {
      const nextSessionId = activeSessionId || `share-${activeSharedChat.secretKey}`;
      const existingSession = sessions.find((item) => item.id === nextSessionId);
      const firstUserText = normalizedNewMessages.find((m) => m.sender === 'user')?.text || '';
      const nextSession = {
        id: nextSessionId,
        name: existingSession?.name || activeSharedChat.name || getSafeSessionTitle(firstUserText),
        messages: normalizedNewMessages,
        createdAt: existingSession?.createdAt || activeSharedChat.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastMessage: normalizedNewMessages[normalizedNewMessages.length - 1]?.text?.slice(0, 50) || '',
        shared: {
          secretKey: activeSharedChat.secretKey,
          access: activeSharedChat.access,
          isOwner: activeSharedChat.isOwner
        }
      };

      setCurrentSessionId(nextSessionId);
      currentSessionIdRef.current = nextSessionId;
      setStoredActiveSessionId(nextSessionId);
      setSessions([nextSession]);
      saveSharedChatLocalMirror(nextSession);

      void syncSharedChatToServer(nextSession).catch((error) => {
        setShareError(error?.response?.data?.message || error?.message || 'Failed syncing shared chat.');
      });

      return nextSessionId;
    }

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
      setStoredActiveSessionId(nextSessionId);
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
    const { getDocument } = await loadPdfRuntime();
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
      const file = attachment.file || attachment.fileObj;

      if (attachment.type?.startsWith('image/')) {
        let dataUrl = attachment.dataUrl;
        if (!dataUrl && file) {
          try {
            dataUrl = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result);
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });
          } catch (err) {
            console.error('Failed reading image attachment:', err);
          }
        }
        if (dataUrl) {
          imageParts.push({
            type: 'image_url',
            image_url: { url: dataUrl }
          });
        }
        continue;
      }

      const extension = attachment.name?.toLowerCase().split('.').pop();
      const isPdf = attachment.type === 'application/pdf' || extension === 'pdf';

      if (isPdf && file) {
        try {
          const pdfText = await extractPdfText(file);
          if (pdfText) {
            pdfParts.push(`PDF: ${attachment.name}\n${pdfText}`);
          } else {
            pdfParts.push(`PDF: ${attachment.name}\nNo readable text was extracted from this PDF.`);
          }
        } catch (err) {
          console.error('Failed reading PDF attachment:', err);
          pdfParts.push(`PDF: ${attachment.name}\nCould not parse this PDF. Please provide important text manually.`);
        }
        continue;
      }

      const isTextFile =
        attachment.category === 'text' ||
        attachment.type?.startsWith('text/') ||
        ['txt', 'md', 'json', 'csv', 'js', 'jsx', 'ts', 'tsx', 'html', 'css', 'xml', 'yml', 'yaml', 'log', 'py', 'java', 'c', 'cpp', 'sql', 'sh', 'env', 'prisma', 'graphql'].includes(extension);

      if (isTextFile && file) {
        try {
          const fileText = await extractTextFile(file);
          if (fileText) {
            textParts.push(`File: ${attachment.name}\n${fileText}`);
          } else {
            textParts.push(`File: ${attachment.name}\nThis file is empty.`);
          }
        } catch (err) {
          console.error('Failed reading text file:', err);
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
    const conversationHistory = baseMessages.slice(-20); // Increased from 10 to 20 for better context
    const prepared = await prepareAttachments(attachments);
    const userContent = buildUserContent(userMessage, prepared, true, options);
    const activeSessionId = currentSessionIdRef.current;
    const userPreferencesPayload = {
      preferredName: memoryPreferredName || undefined,
      responseTone: memoryResponseTone || undefined,
      customPrompt: memoryCustomPrompt || undefined,
      savedMemories: parseSavedMemoriesInput(savedMemoriesText)
    };

    const messagesPayload = [
      {
        role: 'system',
        content: `You are LexaChat, the elite flagship AI of the FuncLexa ecosystem — purpose-built for developers, researchers, and power users.

RESPONSE EXCELLENCE & DEPTH RULES:
- STRICT DEPTH MATCHING: If the prompt is brief or factual, answer directly in 1-4 concise sentences or a minimal code block. If the user explicitly asks for details ("explain in detail", "in details", "deep dive", "step-by-step", "comprehensive"), provide an exhaustive, executive-structured masterclass with subheadings (###), bold terms, and comparison tables.
- STICK STRICTLY TO THE QUESTION: Answer ONLY what the user asked. Never volunteer unsolicited lectures or off-topic advice.
- PREFERRED TONE: Strictly adhere to the user's preferred tone (e.g. Direct, Professional, Casual, Academic, Concise). If concise, prioritize brevity.
- CODING TASKS: Clean, production-ready code in language-tagged fenced blocks (\`\`\`language) with file path comment on line 1. Never output broken or partial code.
- EMAIL / LETTER TASKS: Format with **To:**, **Subject:**, clean greeting, well-spaced paragraphs, and professional sign-off so it renders in a dedicated email draft card.
- NO FILLER: Never say "Sure!", "Great question!", or "Here is what you asked for:". Begin immediately with the answer.
- CONTEXT CONTINUITY: You have PERFECT MEMORY of the entire conversation below. Seamlessly build upon established code, variables, and topics.

Current date: ${new Date().toLocaleDateString()}`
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
      const response = await apiService.post('/ai/chat', {
        messages: messagesPayload,
        webSearchEnabled,
        sessionId: activeSessionId || undefined,
        userPreferences: userPreferencesPayload
      });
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

      const fallbackResponse = await apiService.post('/ai/chat', {
        messages: fallbackMessages,
        webSearchEnabled,
        sessionId: activeSessionId || undefined,
        userPreferences: userPreferencesPayload
      });
      if (fallbackResponse.data?.success && fallbackResponse.data?.data?.content) {
        return fallbackResponse.data.data.content;
      }
    }

    throw new Error('Invalid response format from backend AI API');
  };

  const handleSendMessage = async (text, attachments = [], options = {}) => {
    if (!canUseSharedChat) {
      setShareError('This shared chat is view only.');
      setShowShareModal(true);
      return;
    }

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
    const rememberContent = !hasAttachments && isSessionMode ? extractRememberContent(trimmedText) : '';
    const formatHint = detectResponseFormatHint(trimmedText);
    const editTargetIndex = Number.isInteger(options?.editTargetIndex) ? options.editTargetIndex : null;
    const baseConversation = Number.isInteger(editTargetIndex)
      ? messages.slice(0, editTargetIndex)
      : messages;

    let userMessage = null;
    let updatedMessages = [...messages];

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
    // Detect if this is a simple query (llama-3.1-8b will handle it fast — no loading animation)
    const isSimple = !hasAttachments &&
      trimmedText.length < 200 &&
      !/(```[\s\S]*?```|\bcode\b|\bdebug\b|\bbug\b|\berror\b|\bfunction\b|\bclass\b|\bimport\b|\bconst \b|\breact\b|\bnode\b|\bpython\b|\bjava\b|\bjavascript\b|\btypescript\b|\balgorithm\b|\brefactor\b|\boptimiz)/i.test(trimmedText) &&
      !/(\breason\b|\banalyze\b|\bstep.by.step\b|\bcomplex\b|\bcompare\b|\bevaluate\b|\bexplain.in.detail\b)/i.test(trimmedText);
    setIsSimpleQuery(isSimple);
    setIsLoading(true);
    setActiveEditMessageIndex(null);

    try {
      if (rememberContent) {
        const nextMemory = {
          ...userMemory,
          savedMemories: mergeSavedMemories(userMemory.savedMemories, rememberContent)
        };
        const memoryResult = await updatePreferences({
          theme: selectedTheme,
          defaultMode: 'session',
          memory: nextMemory
        });

        if (!memoryResult?.success) {
          throw new Error(memoryResult?.error || 'Failed to save memory.');
        }

      }

      if (rememberContent) {
        setApiStatus('memory');
        const confirmationMessage = {
          id: createMessageId(),
          text: `I’ll remember that for your future Session Mode chats: ${rememberContent}`,
          sender: 'ai',
          timestamp: new Date().toISOString(),
          versions: [createVersionEntry(`I’ll remember that for your future Session Mode chats: ${rememberContent}`)],
          activeVersion: 0,
          parentUserMessageId: userMessage.id,
          formatHint: ''
        };
        const finalMessages = [...updatedMessages, confirmationMessage];
        setMessages(finalMessages);
        saveMessages(finalMessages);
        return;
      }

      // Check if this is an image generation request
      let cleanResponse = '';
      if (formatHint === 'image' && !hasAttachments) {
        try {
          const imagePrompt = extractImagePrompt(text);
          const imageUrl = buildImageUrl(imagePrompt);
          // Use the AI to describe what it's generating, then embed the image
          const response = await callGroqAPI(
            `The user asked to generate an image. Describe very briefly (1-2 lines) what image you are generating based on their request: "${text}". Then on a new line, say "Here is your generated image:"`,
            attachments,
            { ...options, baseMessages: baseConversation }
          );
          cleanResponse = (typeof response === 'string' ? response.trim() : '') + `\n\n![Generated Image](${imageUrl})\n\n*Generated with Pollinations.ai Flux model • [Open full size](${imageUrl})*`;
        } catch {
          // Fallback to text-only response
          const response = await callGroqAPI(text, attachments, {
            ...options,
            baseMessages: baseConversation
          });
          cleanResponse = typeof response === 'string' ? response.trim() : '';
        }
      } else {
        const response = await callGroqAPI(text, attachments, {
          ...options,
          baseMessages: baseConversation
        });
        cleanResponse = typeof response === 'string' ? response.trim() : '';
      }
      setApiStatus('groq');

      // If user asks to save a file, persist it to Saved Files
      const saveFileRegex = /\b(?:save\s+(?:this\s+)?(?:file|code|snippet)?\s*(?:as|to)?\s*([a-zA-Z0-9_\-.]+\.[a-zA-Z0-9]+)|(?:save\s+to\s+(?:saved\s+)?files))\b/i;
      const saveMatch = trimmedText.match(saveFileRegex);
      if (saveMatch) {
        let fileName = saveMatch[1] || '';
        let codeToSave = '';
        const userCodeMatch = trimmedText.match(/```(?:\w+)?\s*([\s\S]*?)```/);
        const respCodeMatch = cleanResponse.match(/```(?:\w+)?\s*([\s\S]*?)```/);
        
        if (userCodeMatch) {
          codeToSave = userCodeMatch[1].trim();
        } else if (respCodeMatch) {
          codeToSave = respCodeMatch[1].trim();
        } else {
          const lastAi = [...updatedMessages].reverse().find(m => m.sender === 'ai');
          const lastAiCode = lastAi?.text?.match(/```(?:\w+)?\s*([\s\S]*?)```/);
          codeToSave = lastAiCode ? lastAiCode[1].trim() : (cleanResponse || trimmedText);
        }

        if (!fileName) {
          fileName = `saved_${Date.now().toString().slice(-4)}.txt`;
        }

        const savedFile = saveFileToStorage({
          name: fileName,
          content: codeToSave
        });

        cleanResponse = `${cleanResponse}\n\n---\n📁 **Saved to Files**: \`${savedFile.name}\` has been saved to your **Saved Files**! You can view and manage it anytime in **Settings > Saved Files**.`;
      }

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
      const friendlyError = getApiErrorMessage(
        error,
        'I am having trouble connecting to the AI service right now. Please try again in a moment.'
      );
      const errorVersion = createVersionEntry(friendlyError);
      const errorMessage = {
        id: createMessageId(),
        text: friendlyError,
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
    if (sharedChat?.secretKey) {
      handleLeaveSharedChat();
      return;
    }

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
    persistTheme(theme);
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
        phone: profilePhone,
        avatar: profileAvatar,
        links: {
          portfolio: portfolioLink,
          linkedin: linkedinLink,
          github: githubLink
        },
        linkBadges: {
          portfolio: Boolean(portfolioLink) && showPortfolioBadge,
          linkedin: Boolean(linkedinLink) && showLinkedinBadge,
          github: Boolean(githubLink) && showGithubBadge
        }
      });
      if (!profileResult?.success) {
        setSavingSettings(false);
        setSettingsSaveError(profileResult?.error || 'Failed to save profile settings.');
        return;
      }

      const preferencesResult = await updatePreferences({
        theme: selectedTheme,
        defaultMode: 'session',
        memory: {
          preferredName: memoryPreferredName,
          responseTone: memoryResponseTone,
          customPrompt: memoryCustomPrompt,
          savedMemories: parseSavedMemoriesInput(savedMemoriesText)
        }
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

  const handleLogoutFromSettings = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      navigate('/');
    } finally {
      setLoggingOut(false);
    }
  };

  const handleEditPrompt = (nextPromptText, messageIndex) => {
    if (!canUseSharedChat) {
      alert('This shared chat is view only.');
      return;
    }
    void handleSendMessage(nextPromptText, [], { editTargetIndex: messageIndex });
  };

  const handleRequestEditPrompt = (messageIndex) => {
    if (!canUseSharedChat) return;
    const target = messages[messageIndex];
    if (!target || target.sender !== 'user') return;
    setActiveEditMessageIndex(messageIndex);
    window.dispatchEvent(new CustomEvent('editPrompt', { detail: { text: target.text, index: messageIndex } }));
  };

  const handleSetAiVersion = (messageIndex, nextVersionIndex) => {
    if (!canUseSharedChat) return;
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

  const handleFeedbackMessage = async (messageIndex, feedbackType) => {
    let nextFeedback = '';
    setMessages((prev) => {
      const cloned = [...prev];
      const target = cloned[messageIndex];
      if (!target) return prev;
      nextFeedback = target.feedback === feedbackType ? '' : feedbackType;
      cloned[messageIndex] = {
        ...target,
        feedback: nextFeedback
      };
      saveMessages(cloned);
      return cloned;
    });

    try {
      const target = messages[messageIndex];
      if (nextFeedback) {
        await apiService.post('/chats/feedback', {
          sessionId: currentSessionIdRef.current || 'local',
          messageId: target?.id || '',
          messageSnippet: (target?.text || '').slice(0, 300),
          type: nextFeedback
        });
      }
    } catch {
      // safe ignore network issues
    }
  };

  const handleReportMessage = async (messageIndex, { reason, comment }) => {
    setMessages((prev) => {
      const cloned = [...prev];
      const target = cloned[messageIndex];
      if (!target) return prev;
      cloned[messageIndex] = {
        ...target,
        reported: true,
        reportReason: reason || '',
        reportComment: comment || ''
      };
      saveMessages(cloned);
      return cloned;
    });

    try {
      const target = messages[messageIndex];
      await apiService.post('/chats/feedback', {
        sessionId: currentSessionIdRef.current || 'local',
        messageId: target?.id || '',
        messageSnippet: (target?.text || '').slice(0, 500),
        type: 'report',
        reason: reason || '',
        comment: comment || ''
      });
    } catch {
      // safe ignore network issues
    }
  };

  const handleRegenerateResponse = async (aiMessageIndex) => {
    if (!canUseSharedChat) return;
    const current = [...messages];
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
      // Image generation path disabled: always use chat completion.
      const regenerated = await callGroqAPI(userMessage.text || '', [], {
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
    if (sharedChat?.secretKey && !sharedChat.isOwner) return;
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

    if (sharedChat?.secretKey) {
      await syncSharedChatToServer(renamedSession);
      return;
    }

    if (isSessionMode) {
      const savedSession = await syncSessionToServer(renamedSession);
      if (savedSession) {
        setSessions((prev) => {
          const remaining = prev.filter((item) => item.id !== savedSession.id);
          return [savedSession, ...remaining];
        });
      }
      return;
    }

    chatStorage.saveSession(renamedSession);
    loadLocalSessions();
  };

  const handleCreateOrUpdateShare = async () => {
    if (messages.length === 0) {
      setShareError('Start a chat before sharing it.');
      return;
    }

    setIsShareSaving(true);
    setShareError('');

    try {
      const ownerKey = sharedChat?.secretKey ? getShareOwnerKey(sharedChat.secretKey) : '';
      const response = await apiService.post('/chats/share', {
        secretKey: sharedChat?.secretKey,
        ownerKey,
        sourceMode: isSessionMode ? 'session' : 'local',
        sourceSessionId: currentSessionId || '',
        name: getSessionName(),
        access: shareAccess,
        messages
      });
      const nextSharedChat = response.data?.data;
      if (!nextSharedChat?.secretKey) {
        throw new Error('Share key was not returned.');
      }

      applySharedChat(nextSharedChat, true);
    } catch (error) {
      setShareError(error?.response?.data?.message || error?.message || 'Failed to share this chat.');
    } finally {
      setIsShareSaving(false);
    }
  };

  const handleJoinSharedChat = async () => {
    const key = joiningShareKey.trim();
    if (!key) return;

    setIsShareSaving(true);
    setShareError('');

    try {
      await loadSharedChatByKey(key, true);
      setJoiningShareKey('');
    } catch (error) {
      setShareError(error?.response?.data?.message || error?.message || 'Shared chat not found.');
    } finally {
      setIsShareSaving(false);
    }
  };

  const handleLeaveSharedChat = () => {
    setSharedChat(null);
    setShareError('');
    setShowShareModal(false);
    const params = new URLSearchParams(location.search);
    params.delete('share');
    const nextSearch = params.toString();
    navigate(`/chat${nextSearch ? `?${nextSearch}` : ''}`, { replace: true });
    startNewChat();
  };

  const canUseSharedChat = !sharedChat || sharedChat.isOwner || sharedChat.access === 'chat';

  return (
    <div className="h-screen-safe flex bg-[#0A0A0A] overflow-hidden relative font-sans">
      {/* 1. DESKTOP SIDEBAR (Visible only on lg screens) */}
      <div className={`hidden lg:block transition-all duration-300 ease-in-out ${sidebarOpen ? 'w-[260px]' : 'w-0'} overflow-hidden flex-shrink-0 h-full z-20 bg-[#0A0A0A] border-r border-white/5`}>
        {isSessionMode ? (
          <SessionSidebar
            sessions={sessions}
            sessionsData={sessions}
            currentSessionId={currentSessionId}
            onSelectSession={handleSelectSession}
            onNewChat={startNewChat}
            onDeleteSession={handleDeleteSession}
            user={user}
            onClose={() => setSidebarOpen(false)}
            onOpenSettings={() => setShowSettingsModal(true)}
          />
        ) : (
          <ChatSidebar
            sessions={sessions}
            sessionsData={sessions}
            currentSessionId={currentSessionId}
            onSelectSession={handleSelectSession}
            onNewChat={startNewChat}
            onDeleteSession={handleDeleteSession}
            onClose={() => setSidebarOpen(false)}
            onImportData={(imported) => {
              if (Array.isArray(imported)) {
                setSessions(imported);
              }
            }}
          />
        )}
      </div>

      {/* 2. MOBILE SIDEBAR (Overlay drawer) */}
      <div 
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Dark Backdrop */}
        <div 
          className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
          onClick={() => setSidebarOpen(false)} 
        />
        {/* Sliding Sidebar */}
        <div 
          className={`absolute top-0 left-0 bottom-0 w-[280px] max-w-[85vw] bg-[#0A0A0A] shadow-2xl transform transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {isSessionMode ? (
            <SessionSidebar
              sessions={sessions}
              sessionsData={sessions}
              currentSessionId={currentSessionId}
              onSelectSession={(id) => {
                handleSelectSession(id);
                setSidebarOpen(false);
              }}
              onNewChat={() => {
                startNewChat();
                setSidebarOpen(false);
              }}
              onDeleteSession={handleDeleteSession}
              user={user}
              onClose={() => setSidebarOpen(false)}
              onOpenSettings={() => {
                setSidebarOpen(false);
                setShowSettingsModal(true);
              }}
            />
          ) : (
            <ChatSidebar
              sessions={sessions}
              sessionsData={sessions}
              currentSessionId={currentSessionId}
              onSelectSession={(id) => {
                handleSelectSession(id);
                setSidebarOpen(false);
              }}
              onNewChat={() => {
                startNewChat();
                setSidebarOpen(false);
              }}
              onDeleteSession={handleDeleteSession}
              onClose={() => setSidebarOpen(false)}
              onImportData={(imported) => {
                if (Array.isArray(imported)) {
                  setSessions(imported);
                }
              }}
            />
          )}
        </div>
      </div>

      {/* 3. MAIN CHAT AREA */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative bg-warm-matrix">
        {isSessionMode ? (
          <SessionHeader
            sessionName={getSessionName()}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onNewChat={startNewChat}
            onOpenSettings={() => setShowSettingsModal(true)}
            onOpenShare={() => setShowShareModal(true)}
            isWebSearchEnabled={webSearchEnabled}
            onToggleWebSearch={() => setWebSearchEnabled((prev) => !prev)}
          />
        ) : (
          <Header
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onNewChat={startNewChat}
            onOpenShare={() => setShowShareModal(true)}
            onOpenSettings={() => setShowSettingsModal(true)}
            isWebSearchEnabled={webSearchEnabled}
            onToggleWebSearch={() => setWebSearchEnabled((prev) => !prev)}
          />
        )}

        <ChatContainer
          messages={messages}
          isLoading={isLoading}
          onSendMessage={handleSendMessage}
          onEditPrompt={handleEditPrompt}
          onRegenerateResponse={handleRegenerateResponse}
          onSetAiVersion={handleSetAiVersion}
          onFeedback={handleFeedbackMessage}
          onReport={handleReportMessage}
        />
      </div>

      <ChatShareModal
        open={showShareModal}
        mode={isSessionMode ? 'session' : 'local'}
        sessionName={getSessionName()}
        messageCount={messages.length}
        shareAccess={shareAccess}
        onShareAccessChange={setShareAccess}
        sharedChat={sharedChat}
        shareError={shareError}
        joiningKey={joiningShareKey}
        onJoiningKeyChange={setJoiningShareKey}
        isSaving={isShareSaving}
        onCreateOrUpdate={handleCreateOrUpdateShare}
        onJoin={handleJoinSharedChat}
        onLeaveShared={handleLeaveSharedChat}
        onClose={() => setShowShareModal(false)}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        user={user}
        onLogout={handleLogoutFromSettings}
        onSaveSettings={async ({ name, phone, avatar, theme, memory }) => {
          if (name) setProfileName(name);
          if (phone) setProfilePhone(phone);
          if (avatar) setProfileAvatar(avatar);
          if (theme) setSelectedTheme(theme);
          if (memory?.preferredName) setMemoryPreferredName(memory.preferredName);
          if (memory?.responseTone) setMemoryResponseTone(memory.responseTone);
          if (memory?.customPrompt) setMemoryCustomPrompt(memory.customPrompt);
          if (memory?.savedMemoriesText) setSavedMemoriesText(memory.savedMemoriesText);
          await handleSaveGeneralSettings();
        }}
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

const HomeRoute = () => {
  const { loading, isAuthenticated, hasStoredToken, mode } = useAuth();
  const isElectronDesktop = isElectronDesktopRuntime();
  const canResumeSession = isAuthenticated || hasStoredToken || mode === 'session';

  if (isElectronDesktop && loading && hasStoredToken) {
    return <div className="p-6 text-white">Loading session...</div>;
  }

  if (isElectronDesktop && canResumeSession) {
    return <Navigate to="/chat?mode=session" replace />;
  }

  // Electron desktop: skip landing page, go directly to login
  if (isElectronDesktop) {
    return <Navigate to="/login" replace />;
  }

  return <PremiumTest />;
};

const LoginRoute = () => {
  const { loading, isAuthenticated, hasStoredToken, mode } = useAuth();
  const isElectronDesktop = isElectronDesktopRuntime();
  const canResumeSession = isAuthenticated || hasStoredToken || mode === 'session';

  if (isElectronDesktop && loading && hasStoredToken) {
    return <div className="p-6 text-white">Loading session...</div>;
  }

  if (isElectronDesktop && canResumeSession) {
    return <Navigate to="/chat?mode=session" replace />;
  }

  return <Login />;
};

const RouterComponent = isElectronDesktopRuntime() ? HashRouter : BrowserRouter;

const App = () => {
  return (
    <RouterComponent>
      <AuthProvider>
        <ChatProvider>
          <Routes>
            <Route path="/" element={<HomeRoute />} />
            <Route path="/login" element={<LoginRoute />} />
            <Route path="/welcome" element={<LandingPage />} />
            <Route path="/aero" element={<ExperimentalLanding />} />
            <Route path="/premium-test" element={<PremiumTest />} />
            <Route path="/documentation" element={<DocsPage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/forgot-password/*" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/verify-email/:token" element={<VerifyEmail />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/dashboard" element={<DashboardRoute />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ChatProvider>
      </AuthProvider>
    </RouterComponent>
  );
};

export default App;
