// Chat Storage Utility
export class ChatStorage {
  constructor() {
    this.STORAGE_KEY = 'lexachat-sessions';
    this.CURRENT_SESSION_KEY = 'lexachat-current-session';
  }

  // Get all sessions
  getAllSessions() {
    try {
      const sessions = localStorage.getItem(this.STORAGE_KEY);
      return sessions ? JSON.parse(sessions) : [];
    } catch (error) {
      console.error('Error loading sessions:', error);
      return [];
    }
  }

  // Get a specific session
  getSession(sessionId) {
    const sessions = this.getAllSessions();
    return sessions.find(s => s.id === sessionId);
  }

  // Save or update session
  saveSession(session) {
    const sessions = this.getAllSessions();
    const index = sessions.findIndex(s => s.id === session.id);
    
    if (index >= 0) {
      sessions[index] = session;
    } else {
      sessions.push(session);
    }
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(sessions));
    return session;
  }

  // Create new session
  createNewSession(firstMessage = '') {
    const sessionId = Date.now().toString();
    const sessionName = firstMessage 
      ? (firstMessage.substring(0, 30) + (firstMessage.length > 30 ? '...' : ''))
      : 'New Chat';

    const session = {
      id: sessionId,
      name: sessionName,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastMessage: ''
    };

    return this.saveSession(session);
  }

  // Add message to session
  addMessageToSession(sessionId, message, isUser = true) {
    const session = this.getSession(sessionId);
    if (!session) return null;

    const newMessage = {
      text: message,
      sender: isUser ? 'user' : 'ai',
      timestamp: new Date().toISOString()
    };

    session.messages.push(newMessage);
    session.updatedAt = new Date().toISOString();
    session.lastMessage = message.substring(0, 50) + (message.length > 50 ? '...' : '');

    return this.saveSession(session);
  }

  // Delete session
  deleteSession(sessionId) {
    const sessions = this.getAllSessions();
    const filtered = sessions.filter(s => s.id !== sessionId);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
    return true;
  }

  // Clear all sessions
  clearAllSessions() {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.CURRENT_SESSION_KEY);
    return true;
  }

  // Get current session ID
  getCurrentSession() {
    return localStorage.getItem(this.CURRENT_SESSION_KEY);
  }

  // Set current session ID
  setCurrentSession(sessionId) {
    localStorage.setItem(this.CURRENT_SESSION_KEY, sessionId);
  }

  // Clear current session
  clearCurrentSession() {
    localStorage.removeItem(this.CURRENT_SESSION_KEY);
  }

  // Export sessions
  exportSessions() {
    return JSON.stringify(this.getAllSessions(), null, 2);
  }

  // Import sessions
  importSessions(jsonString) {
    try {
      const sessions = JSON.parse(jsonString);
      if (Array.isArray(sessions)) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(sessions));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error importing sessions:', error);
      return false;
    }
  }

  // Get storage usage
  getStorageUsage() {
    const data = localStorage.getItem(this.STORAGE_KEY) || '';
    const bytes = new Blob([data]).size;
    return {
      bytes,
      kilobytes: (bytes / 1024).toFixed(2),
      megabytes: (bytes / (1024 * 1024)).toFixed(2)
    };
  }
}

// Create and export instance
const chatStorage = new ChatStorage();
export default chatStorage;