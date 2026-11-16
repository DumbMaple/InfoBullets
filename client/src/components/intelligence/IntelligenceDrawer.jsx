import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Sparkles, 
  Send, 
  Trash2, 
  ExternalLink, 
  FileText, 
  ShieldCheck, 
  HelpCircle, 
  ArrowUpRight,
  RefreshCw,
  Copy,
  Check,
  Bot
} from 'lucide-react';
import { useIntelligence } from '../../context/IntelligenceContext';

export const IntelligenceDrawer = () => {
  const {
    isOpen,
    articleContext,
    messages,
    isLoading,
    error,
    followUps,
    closeIntelligence,
    clearArticleContext,
    clearHistory,
    sendMessage
  } = useIntelligence();

  const [input, setInput] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopyText = (text, idx) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  const starterChips = articleContext ? [
    'Explain this article in simple terms',
    'Summarize key developments in 3 bullet points',
    'What is the historical background of this issue?',
    'What are the conflicting perspectives on this event?'
  ] : [
    'Give me an executive briefing on today\'s top global news',
    'Explain the biggest breakthroughs in AI this week',
    'What are the key political and economic developments in India today?',
    'What should I know about current regional affairs in Chhattisgarh?'
  ];

  return (
    <div className="intelligence-drawer-overlay" onClick={closeIntelligence}>
      <aside 
        className="intelligence-drawer-panel editorial-card"
        onClick={(e) => e.stopPropagation()}
        aria-label="InfoBullets Intelligence Research Companion"
      >
        {/* Header Strip */}
        <header className="intel-drawer-header">
          <div className="intel-drawer-brand">
            <div className="intel-avatar-box">
              <Sparkles size={18} className="gold-text" />
            </div>
            <div>
              <div className="intel-title-row">
                <span className="intel-title">InfoBullets Intelligence</span>
                <span className="intel-badge">VERIFIED AI</span>
              </div>
              <p className="intel-subtitle">Grounded Journalistic Research Companion</p>
            </div>
          </div>

          <div className="intel-header-actions">
            {messages.length > 0 && (
              <button 
                type="button" 
                className="intel-icon-btn" 
                onClick={clearHistory}
                title="Clear conversation history"
                aria-label="Clear conversation history"
              >
                <Trash2 size={16} />
              </button>
            )}
            <button 
              type="button" 
              className="intel-icon-btn" 
              onClick={closeIntelligence}
              title="Close companion"
              aria-label="Close companion"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Active Article Context Banner */}
        {articleContext && (
          <div className="intel-context-banner">
            <div className="intel-context-info">
              <FileText size={15} className="gold-text flex-shrink-0" />
              <div className="intel-context-text">
                <span className="intel-context-label">ARTICLE GROUNDING ACTIVE:</span>
                <span className="intel-context-title" title={articleContext.title}>
                  {articleContext.title}
                </span>
                <span className="intel-context-source">
                  via {articleContext.source?.name || articleContext.sourceName || 'Wire Feed'}
                </span>
              </div>
            </div>
            <button 
              type="button" 
              className="intel-unlink-btn"
              onClick={clearArticleContext}
              title="Unlink article and chat globally"
            >
              Unlink
            </button>
          </div>
        )}

        {/* Chat Messages Body */}
        <div className="intel-messages-container">
          {messages.length === 0 ? (
            <div className="intel-welcome-view">
              <div className="intel-welcome-icon">
                <Bot size={32} className="gold-text" />
              </div>
              <h3 className="intel-welcome-heading">How can I assist your news research?</h3>
              <p className="intel-welcome-desc">
                {articleContext 
                  ? 'Ask any question about this dispatch. I can summarize, compare coverage, fact-check statements, or explain background context with strict source citations.' 
                  : 'Your AI news companion. Ask for daily briefings, topic deep-dives, or clear explanations of complex global and national events.'}
              </p>

              <div className="intel-starters-section">
                <span className="starters-label">SUGGESTED RESEARCH PROMPTS</span>
                <div className="starters-list">
                  {starterChips.map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="starter-chip"
                      onClick={() => sendMessage(chip)}
                    >
                      <span>{chip}</span>
                      <ArrowUpRight size={14} className="starter-arrow" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="intel-thread">
              {messages.map((msg, index) => (
                <div 
                  key={msg.id || index} 
                  className={`intel-message-row ${msg.role === 'user' ? 'user' : 'assistant'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="intel-msg-avatar">
                      <Sparkles size={14} className="gold-text" />
                    </div>
                  )}

                  <div className="intel-bubble-container">
                    <div className="intel-bubble">
                      <div className="intel-bubble-text">
                        {msg.text.split('\n').map((paragraph, pIdx) => {
                          if (!paragraph.trim()) return <br key={pIdx} />;
                          // Basic bullet parsing
                          if (paragraph.startsWith('- ') || paragraph.startsWith('* ')) {
                            return (
                              <li key={pIdx} className="intel-bullet-item">
                                {paragraph.replace(/^[-*]\s*/, '')}
                              </li>
                            );
                          }
                          // Heading parsing
                          if (paragraph.startsWith('### ')) {
                            return <h4 key={pIdx} className="intel-h4">{paragraph.replace(/^###\s*/, '')}</h4>;
                          }
                          if (paragraph.startsWith('## ')) {
                            return <h3 key={pIdx} className="intel-h3">{paragraph.replace(/^##\s*/, '')}</h3>;
                          }
                          return <p key={pIdx} className="intel-p">{paragraph}</p>;
                        })}
                      </div>

                      {msg.role === 'assistant' && (
                        <div className="intel-bubble-footer">
                          <button
                            type="button"
                            className="intel-copy-btn"
                            onClick={() => handleCopyText(msg.text, index)}
                            title="Copy response to clipboard"
                          >
                            {copiedIndex === index ? (
                              <>
                                <Check size={13} className="gold-text" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          {Array.isArray(msg.citations) && msg.citations.length > 0 && (
                            <div className="intel-citations-row">
                              <span className="citation-tag">CITED WIRE:</span>
                              {msg.citations.map((cite, cIdx) => (
                                <span key={cIdx} className="citation-chip">
                                  {cite.name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="intel-message-row assistant loading-row">
                  <div className="intel-msg-avatar">
                    <RefreshCw size={14} className="gold-text spin-icon" />
                  </div>
                  <div className="intel-bubble-container">
                    <div className="intel-bubble loading-bubble">
                      <div className="intel-thinking-pulse">
                        <span className="pulse-dot" />
                        <span className="pulse-dot" />
                        <span className="pulse-dot" />
                      </div>
                      <span className="thinking-text">InfoBullets Intelligence is analyzing verified wire reporting...</span>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="intel-error-card">
                  <span className="error-text">{error}</span>
                </div>
              )}

              {/* Follow-up question chips */}
              {!isLoading && followUps.length > 0 && (
                <div className="intel-followups-container">
                  <span className="followups-title">EXPLORE FURTHER:</span>
                  <div className="followups-list">
                    {followUps.map((q, qIdx) => (
                      <button
                        key={qIdx}
                        type="button"
                        className="followup-chip"
                        onClick={() => sendMessage(q)}
                      >
                        <HelpCircle size={13} className="gold-text flex-shrink-0" />
                        <span>{q}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form className="intel-input-bar" onSubmit={handleSubmit}>
          <textarea
            ref={inputRef}
            className="intel-textarea"
            placeholder={articleContext ? "Ask about this article (e.g., explain key facts, context, implications)..." : "Ask about today's news, global developments, or regional updates..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={isLoading}
          />
          <button
            type="submit"
            className="intel-send-btn"
            disabled={!input.trim() || isLoading}
            aria-label="Send query"
          >
            <Send size={16} />
          </button>
        </form>
      </aside>
    </div>
  );
};
