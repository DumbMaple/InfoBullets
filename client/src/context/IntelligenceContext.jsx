import React, { createContext, useContext, useState, useCallback } from 'react';
import api from '../services/api';

const IntelligenceContext = createContext(null);

export const IntelligenceProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [articleContext, setArticleContext] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [followUps, setFollowUps] = useState([]);

  // AI Modes: 'casual' | 'deep_dive' | 'quick' | 'explain_new'
  const [currentMode, setCurrentMode] = useState('casual');

  // Language: 'auto' | 'en' | 'hi' | 'hinglish'
  const [currentLanguage, setCurrentLanguage] = useState('auto');

  const openIntelligence = useCallback((initialArticle = null, starterPrompt = null, initialMode = null, initialLang = null) => {
    if (initialArticle) {
      setArticleContext(initialArticle);
    }
    if (initialMode) {
      setCurrentMode(initialMode);
    }
    if (initialLang) {
      setCurrentLanguage(initialLang);
    }
    setIsOpen(true);
    if (starterPrompt) {
      sendMessage(starterPrompt, initialArticle, initialMode || currentMode, initialLang || currentLanguage);
    }
  }, [currentMode, currentLanguage]);

  const closeIntelligence = useCallback(() => {
    setIsOpen(false);
  }, []);

  const clearArticleContext = useCallback(() => {
    setArticleContext(null);
  }, []);

  const clearHistory = useCallback(() => {
    setMessages([]);
    setError(null);
    setFollowUps([]);
  }, []);

  const sendMessage = useCallback(async (
    text, 
    overrideArticleContext = undefined,
    overrideMode = undefined,
    overrideLanguage = undefined
  ) => {
    if (!text || !text.trim()) return;

    const queryText = text.trim();
    const activeCtx = overrideArticleContext !== undefined ? overrideArticleContext : articleContext;
    const activeMode = overrideMode !== undefined ? overrideMode : currentMode;
    const activeLang = overrideLanguage !== undefined ? overrideLanguage : currentLanguage;

    // Add user message to thread
    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: queryText,
      mode: activeMode,
      language: activeLang,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setError(null);

    try {
      // Build history for backend
      const historyPayload = messages.slice(-4).map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await api.post('/intelligence/chat', {
        message: queryText,
        articleContext: activeCtx,
        history: historyPayload,
        mode: activeMode,
        language: activeLang
      });

      if (res.success && res.data) {
        const assistantMsg = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          text: res.data.answer,
          mode: res.data.mode || activeMode,
          language: res.data.language || activeLang,
          citations: res.data.citations || [],
          timestamp: new Date().toISOString()
        };

        setMessages((prev) => [...prev, assistantMsg]);
        setFollowUps(res.data.suggestedFollowUps || []);
      } else {
        throw new Error(res.message || 'Unable to generate intelligence analysis.');
      }
    } catch (err) {
      console.error('Intelligence AI query failed:', err);
      setError(err.message || 'Intelligence service connection temporarily unavailable.');
    } finally {
      setIsLoading(false);
    }
  }, [articleContext, messages, currentMode, currentLanguage]);

  return (
    <IntelligenceContext.Provider
      value={{
        isOpen,
        articleContext,
        messages,
        isLoading,
        error,
        followUps,
        currentMode,
        setCurrentMode,
        currentLanguage,
        setCurrentLanguage,
        openIntelligence,
        closeIntelligence,
        clearArticleContext,
        clearHistory,
        sendMessage
      }}
    >
      {children}
    </IntelligenceContext.Provider>
  );
};

export const useIntelligence = () => {
  const context = useContext(IntelligenceContext);
  if (!context) {
    throw new Error('useIntelligence must be used within an IntelligenceProvider');
  }
  return context;
};

export default IntelligenceContext;
