import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { getChatStorageStrategy } from '../services/chatStorageFactory';
import apiService from '../services/apiService';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const { user, mode } = useAuth();
  const [storage, setStorage] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Initialize storage strategy based on mode
  useEffect(() => {
    const storageStrategy = getChatStorageStrategy(mode, apiService);
    setStorage(storageStrategy);
  }, [mode, user]);

  // Load sessions when storage changes
  useEffect(() => {
    if (storage) {
      loadSessions();
    }
  }, [storage]);

  // Load current session when sessions change
  useEffect(() => {
    if (storage && sessions.length > 0) {
      const loadCurrent = async () => {
        const sessionId = await storage.getCurrentSession();
        if (sessionId) {
          loadSession(sessionId);
        }
      };
      loadCurrent();
    }
  }, [sessions]);

  const loadSessions = async () => {
    try {
      setLoading(true);
      const allSessions = await storage.getSessions();
      setSessions(allSessions);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSession = async (sessionId) => {
    try {
      setLoading(true);
      // Implementation depends on storage strategy
      // For local: get from sessions array
      // For server: might need API call
      const session = sessions.find(s => s.id === sessionId);
      if (session) {
        setMessages(session.messages || []);
        setCurrentSessionId(sessionId);
        storage.setCurrentSession(sessionId);
      }
    } catch (error) {
      console.error('Error loading session:', error);
    } finally {
      setLoading(false);
    }
  };

  const createNewSession = async (firstMessage = '') => {
    try {
      setLoading(true);
      const sessionId = Date.now().toString();
      const sessionName = firstMessage 
        ? firstMessage.substring(0, 30) + (firstMessage.length > 30 ? '...' : '')
        : 'New Chat';

      const session = {
        id: sessionId,
        name: sessionName,
        messages: firstMessage ? [{
          text: firstMessage,
          sender: 'user',
          timestamp: new Date().toISOString()
        }] : [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        metadata: {
          lastMessage: firstMessage ? (firstMessage.substring(0, 50) + '...') : '',
          messageCount: firstMessage ? 1 : 0
        }
      };

      const savedSession = await storage.saveSession(session);
      setSessions(prev => [savedSession, ...prev]);
      setMessages(session.messages);
      setCurrentSessionId(sessionId);
      storage.setCurrentSession(sessionId);
      
      return savedSession;
    } catch (error) {
      console.error('Error creating session:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const saveMessage = async (text, sender) => {
    if (!currentSessionId) {
      await createNewSession(sender === 'user' ? text : '');
    }

    const newMessage = {
      text,
      sender,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);

    // Update session in storage
    const session = sessions.find(s => s.id === currentSessionId);
    if (session) {
      session.messages = updatedMessages;
      session.updatedAt = new Date().toISOString();
      await storage.saveSession(session);
    }
  };

  const deleteSession = async (sessionId) => {
    try {
      setLoading(true);
      await storage.deleteSession(sessionId);
      
      setSessions(prev => prev.filter(s => s.id !== sessionId));
      
      if (sessionId === currentSessionId) {
        setMessages([]);
        setCurrentSessionId(null);
        storage.clearCurrentSession();
      }
    } catch (error) {
      console.error('Error deleting session:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    sessions,
    messages,
    currentSessionId,
    loading,
    createNewSession,
    loadSession,
    saveMessage,
    deleteSession,
    refreshSessions: loadSessions
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};