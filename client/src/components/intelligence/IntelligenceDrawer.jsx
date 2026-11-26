import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  X, 
  Sparkles, 
  Send, 
  Square,
  ExternalLink, 
  FileText, 
  ShieldCheck, 
  HelpCircle, 
  ArrowUpRight,
  Copy,
  Check,
  Bot,
  Zap,
  BookOpen,
  Timer,
  Baby,
  Globe2,
  ChevronDown,
  RotateCcw,
  AlertCircle,
  Info
} from 'lucide-react';
import { useIntelligence } from '../../context/IntelligenceContext';

const AI_MODES = [
  { id: 'casual', label: 'Casual', icon: Zap, desc: 'Simple, friendly, conversational' },
  { id: 'deep_dive', label: 'Deep Dive', icon: BookOpen, desc: 'Detailed research & context' },
  { id: 'quick', label: 'Quick Mode', icon: Timer, desc: 'Short answers & key facts' },
  { id: 'explain_new', label: "Explain Like I'm New", icon: Baby, desc: 'Breaks down from scratch' }
];

const AI_LANGUAGES = [
  { id: 'auto', label: 'Auto-Detect', flag: '🌐' },
  { id: 'en', label: 'English', flag: '🇬🇧' },
  { id: 'hi', label: 'Hindi (हिंदी)', flag: '🇮🇳' },
  { id: 'hinglish', label: 'Hinglish (हिंग्लिश)', flag: '💬' }
];

const THINKING_MESSAGES = [
  'Thinking...',
  'Checking the latest reports...',
  'Connecting the dots...',
  'Putting the story together...'
];

// Helper to render formatted markdown inline without giant boxes
const FormattedMessage = ({ text }) => {
  if (!text) return null;

  const blocks = useMemo(() => {
    const rawLines = text.split('\n');
    const parsed = [];
    let currentList = [];

    const flushList = () => {
      if (currentList.length > 0) {
        parsed.push({ type: 'list', items: [...currentList] });
        currentList = [];
      }
    };

    rawLines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        flushList();
        return;
      }

      // Headings
      if (trimmed.startsWith('### ')) {
        flushList();
        parsed.push({ type: 'h3', content: trimmed.replace(/^###\s*/, '') });
      } else if (trimmed.startsWith('## ')) {
        flushList();
        parsed.push({ type: 'h2', content: trimmed.replace(/^##\s*/, '') });
      } else if (trimmed.startsWith('# ')) {
        flushList();
        parsed.push({ type: 'h1', content: trimmed.replace(/^#\s*/, '') });
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('• ')) {
        // Bullet item
        currentList.push(trimmed.replace(/^[-*•]\s*/, ''));
      } else if (/^\d+\.\s/.test(trimmed)) {
        // Numbered item
        currentList.push(trimmed.replace(/^\d+\.\s*/, ''));
      } else {
        flushList();
        parsed.push({ type: 'p', content: trimmed });
      }
    });

    flushList();
    return parsed;
  }, [text]);

  const renderInlineFormatted = (str) => {
    // Basic bold **text** parsing
    const parts = str.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="intel-bold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="intel-editorial-content">
      {blocks.map((block, idx) => {
        if (block.type === 'h1' || block.type === 'h2') {
          return (
            <h3 key={idx} className="intel-editorial-h2">
              {renderInlineFormatted(block.content)}
            </h3>
          );
        }
        if (block.type === 'h3') {
          return (
            <h4 key={idx} className="intel-editorial-h3">
              {renderInlineFormatted(block.content)}
            </h4>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={idx} className="intel-editorial-list">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="intel-editorial-li">
                  <span className="bullet-dot" aria-hidden="true">•</span>
                  <span>{renderInlineFormatted(item)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="intel-editorial-p">
            {renderInlineFormatted(block.content)}
          </p>
        );
      })}
    </div>
  );
};

export const IntelligenceDrawer = () => {
  const {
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
    closeIntelligence,
    clearArticleContext,
    clearHistory,
    sendMessage,
    retryLastMessage,
    stopGeneration
  } = useIntelligence();

  const [input, setInput] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [thinkingIndex, setThinkingIndex] = useState(0);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Cycle thinking messages every 2.4s for delightful anticipation
  useEffect(() => {
    if (!isLoading) return;
    const interval = setInterval(() => {
      setThinkingIndex((prev) => (prev + 1) % THINKING_MESSAGES.length);
    }, 2400);
    return () => clearInterval(interval);
  }, [isLoading]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  // Smooth autoscroll to latest tokens/messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isStreaming]);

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

  // Curated starter prompts
  const getStarterPrompts = () => {
    if (articleContext) {
      if (currentLanguage === 'hinglish') {
        return [
          'Ye story actually important kyun hai? Simple Hinglish mein samjhao',
          'Iske 3 main key facts batao',
          'Iska background aur aage ka impact kya hoga?'
        ];
      }
      if (currentLanguage === 'hi') {
        return [
          'इस समाचार का मुख्य सार सरल हिंदी में बताइए',
          'इसके 3 सबसे महत्वपूर्ण मुख्य बिंदु क्या हैं?',
          'आम जनता पर इसका क्या प्रभाव पड़ेगा?'
        ];
      }
      if (currentMode === 'quick') {
        return [
          '3-bullet essential summary of this dispatch',
          'Key verified facts & primary figures only',
          'What are the immediate next steps?'
        ];
      }
      if (currentMode === 'explain_new') {
        return [
          "Explain this like I've never heard of it before",
          'What is the core issue using an everyday analogy?',
          'Why does this matter to ordinary people?'
        ];
      }
      if (currentMode === 'deep_dive') {
        return [
          'Investigative breakdown: background origin & market impact',
          'Compare official claims vs ground wire reporting',
          'Geopolitical and policy implications'
        ];
      }
      return [
        'Break down this story in simple, conversational terms',
        'What is the bigger picture behind this headline?',
        'Compare perspectives across different news outlets'
      ];
    }

    if (currentLanguage === 'hinglish') {
      return [
        'Aaj ki sabse important news kya hai? Simple briefing do',
        'India ke tech aur AI space mein kya chal raha hai?',
        'Global economy mein kya bada update hai?'
      ];
    }
    if (currentLanguage === 'hi') {
      return [
        'आज की शीर्ष राष्ट्रीय और अंतर्राष्ट्रीय खबरें क्या हैं?',
        'भारतीय अर्थव्यवस्था और तकनीक जगत के मुख्य समाचार बताइए',
        'पर्यावरण और विज्ञान क्षेत्र की ताजा खबरें बताइए'
      ];
    }
    return [
      "Catch me up on today's essential headlines like a friend",
      'What are the most crucial tech and AI breakthroughs today?',
      'Give me a balanced briefing on global and national markets'
    ];
  };

  const activeLanguageObj = AI_LANGUAGES.find(l => l.id === currentLanguage) || AI_LANGUAGES[0];

  return (
    <div className="intelligence-drawer-overlay" onClick={closeIntelligence}>
      <aside 
        className="intelligence-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="InfoBot Research Companion"
      >
        {/* 1. COMPACT, ELEGANT HEADER */}
        <header className="intel-header-clean">
          <div className="intel-brand-group">
            <span className="intel-live-indicator" aria-hidden="true" />
            <div className="intel-brand-text">
              <span className="intel-brand-title">InfoBot</span>
              <span className="intel-brand-sub">AI Research Companion</span>
            </div>
          </div>

          <div className="intel-header-controls">
            {/* Minimal Language Selector Pill */}
            <div className="intel-lang-menu-wrapper">
              <button
                type="button"
                className="intel-lang-pill-minimal"
                onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                title="Select language"
                aria-label={`Current language: ${activeLanguageObj.label}`}
              >
                <span>{activeLanguageObj.flag}</span>
                <span className="intel-lang-code">{activeLanguageObj.id.toUpperCase()}</span>
                <ChevronDown size={12} className={`intel-chevron ${isLangMenuOpen ? 'open' : ''}`} />
              </button>

              {isLangMenuOpen && (
                <div className="intel-lang-menu-dropdown">
                  {AI_LANGUAGES.map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      className={`intel-lang-item ${currentLanguage === lang.id ? 'active' : ''}`}
                      onClick={() => {
                        setCurrentLanguage(lang.id);
                        setIsLangMenuOpen(false);
                      }}
                    >
                      <span className="lang-item-flag">{lang.flag}</span>
                      <span className="lang-item-label">{lang.label}</span>
                      {currentLanguage === lang.id && <Check size={13} className="gold-text" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Clear Chat Button */}
            {messages.length > 0 && (
              <button 
                type="button" 
                className="intel-action-icon-btn" 
                onClick={clearHistory}
                title="Clear conversation"
                aria-label="Clear conversation history"
              >
                <RotateCcw size={15} />
              </button>
            )}

            {/* Clean Close Button */}
            <button 
              type="button" 
              className="intel-action-icon-btn close-btn" 
              onClick={closeIntelligence}
              title="Close companion"
              aria-label="Close companion"
            >
              <X size={17} />
            </button>
          </div>
        </header>

        {/* 2. MODERN UNDERSTATED MODE SELECTOR */}
        <div className="intel-mode-strip">
          <div className="intel-mode-segmented-control" role="tablist">
            {AI_MODES.map((m) => {
              const Icon = m.icon;
              const isSelected = currentMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`intel-mode-segment ${isSelected ? 'active' : ''}`}
                  onClick={() => setCurrentMode(m.id)}
                  title={m.desc}
                >
                  <Icon size={13} className="mode-segment-icon" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. CONVERSATION AREA */}
        <div className="intel-conversation-viewport">
          {messages.length === 0 ? (
            /* Spacious Welcome Screen */
            <div className="intel-welcome-editorial">
              <div className="intel-welcome-crest">
                <Sparkles size={22} className="gold-text" />
              </div>
              <h2 className="intel-welcome-title">
                What are you curious about?
              </h2>
              <p className="intel-welcome-subtitle">
                {articleContext 
                  ? `Exploring "${articleContext.title}". Ask InfoBot for key takeaways, historical context, or a plain-language breakdown.` 
                  : `Your intelligent, grounded research companion. Ask anything in English, Hindi, or Hinglish.`}
              </p>

              {/* Starter Conversation Prompts */}
              <div className="intel-starters-cluster">
                <span className="starters-cluster-kicker">SUGGESTED EXPLORATIONS</span>
                <div className="starters-grid">
                  {getStarterPrompts().map((promptText, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="intel-starter-card"
                      onClick={() => sendMessage(promptText)}
                    >
                      <span className="starter-text">{promptText}</span>
                      <ArrowUpRight size={13} className="starter-arrow-icon" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Active Message Stream */
            <div className="intel-editorial-stream">
              {messages.map((msg, index) => (
                <div 
                  key={msg.id || index} 
                  className={`intel-stream-item ${msg.role === 'user' ? 'user' : 'assistant'}`}
                >
                  {msg.role === 'user' ? (
                    /* Understated User Bubble */
                    <div className="intel-user-bubble">
                      <p className="intel-user-text">{msg.text}</p>
                    </div>
                  ) : (
                    /* Calm, Editorial Assistant Article */
                    <div className="intel-assistant-article">
                      <div className="intel-article-meta-header">
                        <div className="intel-meta-left">
                          <span className="intel-monogram-spark">
                            <Sparkles size={13} className="gold-text" />
                          </span>
                          <span className="intel-editorial-source-tag">
                            {AI_MODES.find(m => m.id === msg.mode)?.label || 'Casual'}
                          </span>
                        </div>

                        <button
                          type="button"
                          className="intel-mini-copy-btn"
                          onClick={() => handleCopyText(msg.text, index)}
                          title="Copy response"
                        >
                          {copiedIndex === index ? (
                            <>
                              <Check size={12} className="gold-text" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Editorial Markdown Body */}
                      <FormattedMessage text={msg.text} />

                      {/* Interrupted generation indicator with retry button */}
                      {msg.interrupted && (
                        <div className="intel-interrupted-banner">
                          <AlertCircle size={14} className="interrupted-icon" />
                          <div className="interrupted-text-group">
                            <span className="interrupted-lead">Response was interrupted before completion.</span>
                          </div>
                          <button
                            type="button"
                            className="intel-retry-action-btn"
                            onClick={retryLastMessage}
                            title="Retry response"
                          >
                            <RotateCcw size={12} />
                            <span>Retry</span>
                          </button>
                        </div>
                      )}

                      {/* Truncated (Token Limit) Notice */}
                      {msg.isTruncated && (
                        <div className="intel-truncated-banner">
                          <Info size={14} className="gold-text" />
                          <span>Response reached maximum output length.</span>
                          <button
                            type="button"
                            className="intel-continue-action-btn"
                            onClick={() => sendMessage("Please continue your response from where you left off.")}
                            title="Ask InfoBot to continue"
                          >
                            <span>Continue</span>
                            <ArrowUpRight size={12} />
                          </button>
                        </div>
                      )}

                      {/* Clean Citation Footnote */}
                      {Array.isArray(msg.citations) && msg.citations.length > 0 && (
                        <div className="intel-article-citation-box">
                          <ShieldCheck size={13} className="gold-text flex-shrink-0" />
                          <span className="citation-lead">Grounded in wire reporting by:</span>
                          <span className="citation-source-name">{msg.citations[0].name}</span>
                          {msg.citations[0].url && (
                            <a
                              href={msg.citations[0].url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="citation-link"
                              title="Visit official publisher wire"
                            >
                              <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* Elegant, Subtle Thinking/Typing Indicator */}
              {isLoading && (
                <div className="intel-thinking-indicator">
                  <div className="thinking-dots">
                    <span className="dot dot-1" />
                    <span className="dot dot-2" />
                    <span className="dot dot-3" />
                  </div>
                  <span className="thinking-status-phrase">
                    {thinkingStatus || THINKING_MESSAGES[thinkingIndex]}
                  </span>
                </div>
              )}

              {/* Error Notice */}
              {error && (
                <div className="intel-editorial-error">
                  <span>{error}</span>
                </div>
              )}

              {/* Follow-up question chips */}
              {!isLoading && followUps.length > 0 && (
                <div className="intel-next-steps-section">
                  <span className="next-steps-kicker">EXPLORE DEEPER</span>
                  <div className="next-steps-chips">
                    {followUps.map((question, qIdx) => (
                      <button
                        key={qIdx}
                        type="button"
                        className="next-step-chip"
                        onClick={() => sendMessage(question)}
                      >
                        <HelpCircle size={12} className="gold-text flex-shrink-0" />
                        <span>{question}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* 4. MODERN MINIMAL FLOATING COMPOSER */}
        <div className="intel-composer-wrapper">
          {/* Article Context Floating Tag */}
          {articleContext && (
            <div className="intel-grounding-pill">
              <div className="grounding-left">
                <FileText size={12} className="gold-text flex-shrink-0" />
                <span className="grounding-title" title={articleContext.title}>
                  Grounded: {articleContext.title}
                </span>
              </div>
              <button
                type="button"
                className="grounding-dismiss-btn"
                onClick={clearArticleContext}
                title="Unlink article context"
                aria-label="Unlink article context"
              >
                <X size={12} />
              </button>
            </div>
          )}

          {/* Message Composer Form */}
          <form className="intel-floating-composer" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              className="intel-composer-input"
              placeholder={
                currentLanguage === 'hinglish'
                  ? 'Poocho kuch bhi (Enter to send)...'
                  : currentLanguage === 'hi'
                  ? 'कोई भी प्रश्न पूछें (Enter दबाएं)...'
                  : articleContext 
                  ? "Ask about this story (Enter to send)..."
                  : "Ask anything about today's news..."
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
            />

            {isLoading || isStreaming ? (
              <button
                type="button"
                className="intel-stop-btn"
                onClick={stopGeneration}
                title="Stop response generation"
                aria-label="Stop generation"
              >
                <Square size={13} fill="currentColor" />
              </button>
            ) : (
              <button
                type="submit"
                className="intel-submit-btn"
                disabled={!input.trim()}
                title="Send query (Enter)"
                aria-label="Send query"
              >
                <Send size={15} />
              </button>
            )}
          </form>
        </div>
      </aside>
    </div>
  );
};

export default IntelligenceDrawer;
