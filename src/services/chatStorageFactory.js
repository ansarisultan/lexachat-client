import chatStorage from './localStorageService';

class LocalStorageStrategy {
  async getSessions() {
    return chatStorage.getAllSessions();
  }

  async saveSession(session) {
    return chatStorage.saveSession(session);
  }

  async deleteSession(sessionId) {
    return chatStorage.deleteSession(sessionId);
  }

  async getCurrentSession() {
    return chatStorage.getCurrentSession();
  }

  setCurrentSession(sessionId) {
    chatStorage.setCurrentSession(sessionId);
  }

  clearCurrentSession() {
    chatStorage.clearCurrentSession();
  }
}

// Server storage strategy (new)
class ServerStorageStrategy {
  constructor(apiService) {
    this.api = apiService;
    this.currentSessionId = null;
  }

  async getSessions() {
    try {
      const response = await this.api.get('/chats/sessions');
      return response.data?.data?.sessions || [];
    } catch (error) {
      console.error('Error loading from server:', error);
      throw error;
    }
  }

  async saveSession(session) {
    try {
      const payload = {
        sessionId: session.id,
        name: session.name,
        messages: session.messages || [],
        metadata: session.metadata || {}
      };
      const response = await this.api.post('/chats/save', payload);
      const saved = response.data?.data;
      if (!saved) return session;
      return {
        ...session,
        id: saved.sessionId || session.id,
        name: saved.name || session.name,
        messages: saved.messages || session.messages || [],
        updatedAt: saved.updatedAt || session.updatedAt
      };
    } catch (error) {
      console.error('Error saving to server:', error);
      throw error;
    }
  }

  async deleteSession(sessionId) {
    try {
      await this.api.delete(`/chats/session/${sessionId}`);
      return true;
    } catch (error) {
      console.error('Error deleting from server:', error);
      throw error;
    }
  }

  async getCurrentSession() {
    return this.currentSessionId;
  }

  setCurrentSession(sessionId) {
    this.currentSessionId = sessionId;
  }

  clearCurrentSession() {
    this.currentSessionId = null;
  }
}

// Factory to get appropriate strategy
export const getChatStorageStrategy = (mode, apiService) => {
  switch (mode) {
    case 'local':
      return new LocalStorageStrategy();
    case 'session':
      return new ServerStorageStrategy(apiService);
    default:
      return new LocalStorageStrategy();
  }
};

export default chatStorage;
