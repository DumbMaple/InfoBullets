import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import api from '../services/api';

const IntelligenceContext = createContext(null);

export const IntelligenceProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [articleContext, setArticleContext] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [thinkingStatus, setThinkingStatus] = useState(null);
  const [error, setError] = useState(null);
  const [followUps, setFollowUps] = useState([]);

  // AI Modes: 'casual' | 'deep_dive' | 'quick' | 'explain_new'
  const [currentMode, setCurrentMode] = useState('casual');

  // Language: 'auto' | 'en' | 'hi' | 'hinglish'
  const [currentLanguage, setCurrentLanguage] = useState('auto');

  // Abort controller for stream cancellation
  const abortControllerRef = useRef(null);

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setIsStreaming(false);
    setThinkingStatus(null);
  }, []);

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
    stopGeneration();
    setMessages([]);
    setError(null);
    setFollowUps([]);
  }, [stopGeneration]);

  const sendMessage = useCallback(async (
    text, 
    overrideArticleContext = undefined,
    overrideMode = undefined,
    overrideLanguage = undefined
  ) => {
    if (!text || !text.trim() || isLoading || isStreaming) return;

    const queryText = text.trim();
    const activeCtx = overrideArticleContext !== undefined ? overrideArticleContext : articleContext;
    const activeMode = overrideMode !== undefined ? overrideMode : currentMode;
    const activeLang = overrideLanguage !== undefined ? overrideLanguage : currentLanguage;

    // Abort any ongoing request before starting a new one
    stopGeneration();

    // Add user message to conversation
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
    setThinkingStatus('Thinking...');
    setError(null);
    setFollowUps([]);

    const assistantId = `ai-${Date.now()}`;
    abortControllerRef.current = new AbortController();

    try {
      // Build conversation history (limit to last 4 turns for low latency and zero prompt bloat)
      const historyPayload = messages.slice(-4).map(m => ({
        role: m.role,
        text: m.text
      }));

      const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
      const token = localStorage.getItem('infobullets_token');

      // Request streaming SSE endpoint
      const response = await fetch(`${apiBase}/intelligence/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          message: queryText,
          articleContext: activeCtx,
          history: historyPayload,
          mode: activeMode,
          language: activeLang,
          stream: true
        }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Request failed with status ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';

      // If Server returned Server-Sent Events stream:
      if (contentType.includes('text/event-stream')) {
        setIsStreaming(true);
        let accumulatedText = '';
        let completedNormally = false;

        // Add initial empty assistant bubble
        setMessages((prev) => [
          ...prev,
          {
            id: assistantId,
            role: 'assistant',
            text: '',
            mode: activeMode,
            language: activeLang,
            citations: [],
            isTruncated: false,
            interrupted: false,
            timestamp: new Date().toISOString()
          }
        ]);

        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          let currentEvent = 'message';
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            if (trimmed.startsWith('event:')) {
              currentEvent = trimmed.slice(6).trim();
            } else if (trimmed.startsWith('data:')) {
              const dataStr = trimmed.slice(5).trim();
              try {
                const payload = JSON.parse(dataStr);
                if (currentEvent === 'status' && payload.status) {
                  setThinkingStatus(payload.status);
                } else if (currentEvent === 'token' && payload.chunk) {
                  setThinkingStatus(null);
                  accumulatedText += payload.chunk;
                  setMessages((prev) => 
                    prev.map((msg) => msg.id === assistantId ? { ...msg, text: accumulatedText } : msg)
                  );
                } else if (currentEvent === 'done') {
                  completedNormally = true;
                  setMessages((prev) => 
                    prev.map((msg) => msg.id === assistantId ? { 
                      ...msg, 
                      text: accumulatedText,
                      citations: payload.citations || [],
                      isTruncated: Boolean(payload.isTruncated),
                      finishReason: payload.finishReason || 'STOP',
                      interrupted: false
                    } : msg)
                  );
                  if (payload.suggestedFollowUps) {
                    setFollowUps(payload.suggestedFollowUps);
                  }
                } else if (currentEvent === 'error') {
                  throw new Error(payload.message || 'Stream processing error');
                }
              } catch (parseErr) {
                // Ignore parse errors on raw tokens
              }
            }
          }
        }

        // If stream ended without an event: done and was not user-aborted:
        if (!completedNormally && !abortControllerRef.current?.signal.aborted) {
          console.warn('[IntelligenceContext] Stream disconnected before completion signal received.');
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId
                ? { ...msg, text: accumulatedText, interrupted: true }
                : msg
            )
          );
        }
      } else {
        // Fallback for non-streaming JSON response
        const res = await response.json();
        if (res.success && res.data) {
          const assistantMsg = {
            id: assistantId,
            role: 'assistant',
            text: res.data.answer,
            mode: res.data.mode || activeMode,
            language: res.data.language || activeLang,
            citations: res.data.citations || [],
            isTruncated: Boolean(res.data.isTruncated),
            finishReason: res.data.finishReason || 'STOP',
            interrupted: false,
            timestamp: new Date().toISOString()
          };
          setMessages((prev) => [...prev, assistantMsg]);
          setFollowUps(res.data.suggestedFollowUps || []);
        } else {
          throw new Error(res.message || 'Unable to generate response.');
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Intelligence request aborted by user');
      } else {
        console.error('Intelligence AI query failed:', err);
        setError(err.message || 'Intelligence service connection temporarily unavailable.');
        // Mark message as interrupted if text was partially received
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId && msg.text
              ? { ...msg, interrupted: true }
              : msg
          )
        );
      }
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      setThinkingStatus(null);
      abortControllerRef.current = null;
    }
  }, [articleContext, messages, currentMode, currentLanguage, isLoading, isStreaming, stopGeneration]);

  const retryLastMessage = useCallback(() => {
    // Find last user query and re-execute
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMsg && lastUserMsg.text) {
      sendMessage(lastUserMsg.text);
    }
  }, [messages, sendMessage]);

  return (
    <IntelligenceContext.Provider
      value={{
        isOpen,
        articleContext,
        messages,
        isLoading,
        isStreaming,
        thinkingStatus,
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
        sendMessage,
        retryLastMessage,
        stopGeneration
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
