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
import ProtectedRoute from './components/auth/ProtectedRoute';

GlobalWorkerOptions.workerSrc = pdfWorker;

const API_CONFIG = {
  MODEL: 'meta-llama/llama-4-scout-17b-16e-instruct'
};

const GeneralSettingsModal = ({
  open,
  user,
  selectedTheme,
  onThemeChange,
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
      <div className="w-full max-w-lg rounded-2xl border border-electric-cyan/30 bg-secondary-bg/95 p-6 shadow-[0_0_45px_rgba(0,229,255,0.22)] animate-soft-rise">
        <div className="mb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-electric-cyan">General Settings</p>
          <h2 className="text-2xl font-semibold text-white mt-1">Welcome, {user?.name || 'User'}</h2>
          <p className="text-sm text-gray-400 mt-2">
            Update your session preferences before you start chatting.
          </p>
        </div>

        <div className="space-y-4">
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
  const { mode, user, updatePreferences } = useAuth();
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
  const [savingSettings, setSavingSettings] = useState(false);
  const [webSearchEnabled, setWebSearchEnabled] = useState(() => {
    const saved = localStorage.getItem('lexachat-web-search-enabled');
    return saved === null ? true : saved === '1';
  });

  const currentSessionIdRef = useRef(null);
  const MAX_PDF_TEXT_CHARS = 12000;
  const sessionParticles = useMemo(
    () =>
      Array.from({ length: 20 }).map(() => ({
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
    id: session.sessionId,
    name: session.name || 'Chat',
    messages: session.messages || [],
    createdAt: session.createdAt || new Date().toISOString(),
    updatedAt: session.updatedAt || new Date().toISOString(),
    lastMessage: session.metadata?.lastMessage || ''
  });

  const pullSessionsFromServer = async () => {
    if (!isSessionMode) return [];

    try {
      const response = await apiService.get('/chats/sessions?limit=25');
      const serverSessions = response.data?.data?.sessions || [];
      const mapped = serverSessions.map(mapServerSessionToLocal);
      setSessions(mapped);
      return mapped;
    } catch (error) {
      console.error('Failed loading sessions from server:', error);
      return [];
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
      setMessages(active.messages || []);
    };

    void init();
  }, [isSessionMode]);

  const syncSessionToServer = async (session) => {
    if (!isSessionMode || !session?.id) return null;

    try {
      const response = await apiService.post('/chats/save', {
        sessionId: session.id,
        name: session.name,
        messages: session.messages || [],
        metadata: {
          lastMessage: session.lastMessage || '',
          messageCount: session.messages?.length || 0
        }
      });

      return mapServerSessionToLocal(response.data?.data || session);
    } catch (error) {
      console.error('Failed syncing session to MongoDB:', error);
      return null;
    }
  };

  const loadSession = (sessionId, sourceSessions = sessions) => {
    const session = sourceSessions.find((item) => item.id === sessionId);
    if (!session) return;

    setMessages(session.messages || []);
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
    const activeSessionId = currentSessionIdRef.current;

    if (isSessionMode) {
      const firstUserText = newMessages.find((m) => m.sender === 'user')?.text || '';
      const nextSessionId = activeSessionId || Date.now().toString();
      const existingSession = sessions.find((item) => item.id === nextSessionId);

      const nextSession = {
        id: nextSessionId,
        name: getSafeSessionTitle(firstUserText),
        messages: newMessages,
        createdAt: existingSession?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastMessage: newMessages[newMessages.length - 1]?.text?.slice(0, 50) || ''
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
      const firstUserText = newMessages.find((m) => m.sender === 'user')?.text || '';
      const firstMessage = getSafeSessionTitle(firstUserText);
      const session = chatStorage.createNewSession(firstMessage);

      if (!session) return null;

      localSessionId = session.id;
      setCurrentSessionId(localSessionId);
      currentSessionIdRef.current = localSessionId;
      chatStorage.setCurrentSession(localSessionId);

      newMessages.forEach((msg) => {
        if (msg.text !== firstMessage || msg.sender !== 'user') {
          chatStorage.addMessageToSession(localSessionId, msg.text, msg.sender === 'user');
        }
      });

      loadLocalSessions();
      return localSessionId;
    }

    const previousLength = messages.length;
    const newMessagesToAdd = newMessages.slice(previousLength);

    newMessagesToAdd.forEach((msg) => {
      chatStorage.addMessageToSession(localSessionId, msg.text, msg.sender === 'user');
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
    const conversationHistory = messages.slice(-10);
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

    const userMessage = {
      text: userText,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    saveMessages(updatedMessages);
    setIsLoading(true);

    try {
      const response = await callGroqAPI(text, attachments, options);
      const cleanResponse = typeof response === 'string' ? response.trim() : '';
      setApiStatus('groq');

      const aiMessage = {
        text: cleanResponse,
        sender: 'ai',
        timestamp: new Date().toISOString()
      };

      const finalMessages = [...updatedMessages, aiMessage];
      setMessages(finalMessages);
      saveMessages(finalMessages);
    } catch (error) {
      setApiStatus('offline');
      const errorMessage = {
        text: `I apologize, but I'm having trouble connecting to the AI service. Error: ${error.message}. Please check your API configuration or try again.`,
        sender: 'ai',
        timestamp: new Date().toISOString()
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
  };

  const handleSaveGeneralSettings = async () => {
    setSavingSettings(true);
    applyTheme(selectedTheme);
    if (isSessionMode) {
      await updatePreferences({
        theme: selectedTheme,
        defaultMode: 'session'
      });
    }
    setSavingSettings(false);
    setShowSettingsModal(false);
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
          sessionsData={sessions}
          onDeleteSession={handleDeleteSession}
          onLocalSessionsChanged={handleLocalSessionsChanged}
          currentSessionId={currentSessionId}
          onSelectSession={handleSelectSession}
          onNewChat={startNewChat}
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
        />

        <InputArea
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          disabled={isLoading}
          apiStatus={apiStatus}
          isSessionMode={isSessionMode}
        />
      </div>

      <GeneralSettingsModal
        open={showSettingsModal}
        user={user}
        selectedTheme={selectedTheme}
        onThemeChange={setSelectedTheme}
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
