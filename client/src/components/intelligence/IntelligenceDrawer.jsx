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
  Bot,
  Zap,
  BookOpen,
  Timer,
  Baby,
  Globe2,
  ChevronDown,
  RotateCcw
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

export const IntelligenceDrawer = () => {
  const {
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
    closeIntelligence,
    clearArticleContext,
    clearHistory,
    sendMessage
  } = useIntelligence();

  const [input, setInput] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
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

  // Dynamic starter prompts tailored to mode and article context
  const getStarterPrompts = () => {
    if (articleContext) {
      if (currentLanguage === 'hinglish') {
        return [
          'Ye news actually important kyun hai? Simple Hinglish mein samjhao',
          'Is story ke 3 main bullet points batao',
          'Iska background kya hai aur aage kya hoga?',
          'Doosre news channels ispar kya bol rahe hain?'
        ];
      }
      if (currentLanguage === 'hi') {
        return [
          'इस समाचार का मुख्य सार सरल हिंदी में समझाइए',
          'इसके 3 सबसे महत्वपूर्ण मुख्य बिंदु क्या हैं?',
          'इस घटना की ऐतिहासिक पृष्ठभूमि क्या है?',
          'आम जनता पर इसका क्या प्रभाव पड़ेगा?'
        ];
      }
      if (currentMode === 'quick') {
        return [
          '3 bullet point key summary of this story',
          'Key verified facts & primary figures only',
          'What happens next in 2 sentences?'
        ];
      }
      if (currentMode === 'explain_new') {
        return [
          "Explain this story like I've never read news about it before",
          'What is the fundamental issue here using an everyday analogy?',
          'Why should an ordinary person care about this?'
        ];
      }
      if (currentMode === 'deep_dive') {
        return [
          'Comprehensive deep dive: tactical analysis & sector impact',
          'Compare official statements vs independent ground reporting',
          'Historical precedent and long-term geopolitical consequences'
        ];
      }
      return [
        'Break down this story in simple, conversational terms',
        'Ye news actually important kyun hai? (Hinglish)',
        'What is the bigger picture behind this headline?',
        'Compare perspectives across different news outlets'
      ];
    }

    // Global feed mode
    if (currentLanguage === 'hinglish') {
      return [
        'Aaj ki sabse important news kya hai? Simple Hinglish briefing do',
        'India ke tech aur AI space mein kya chal raha hai?',
        'Chhattisgarh aur regional updates ka quick summary do',
        'Global economy mein kya bada ho raha hai?'
      ];
    }
    if (currentLanguage === 'hi') {
      return [
        'आज की शीर्ष राष्ट्रीय और अंतर्राष्ट्रीय खबरें क्या हैं?',
        'भारतीय अर्थव्यवस्था और तकनीक जगत के मुख्य समाचार बताइए',
        'छत्तीसगढ़ और क्षेत्रीय विकास पर नवीनतम रिपोर्ट क्या है?'
      ];
    }
    return [
      "Give me today's essential briefing like a smart friend catching me up",
      'What are the most crucial developments in India today?',
      'Explain the latest breakthroughs in AI and robotics without jargon',
      'What is happening in regional governance in Chhattisgarh and Raipur?'
    ];
  };

  const activeLanguageObj = AI_LANGUAGES.find(l => l.id === currentLanguage) || AI_LANGUAGES[0];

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
                <span className="intel-badge">GEN Z COMPANION</span>
              </div>
              <p className="intel-subtitle">Smart • Grounded • Multilingual Research</p>
            </div>
          </div>

          <div className="intel-header-actions">
            {/* Language Selector Dropdown */}
            <div className="intel-lang-menu-wrapper">
              <button
                type="button"
                className="intel-lang-pill-btn"
                onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                title="Select language"
              >
                <span>{activeLanguageObj.flag}</span>
                <span className="lang-pill-text">{activeLanguageObj.label}</span>
                <ChevronDown size={13} className={`lang-chevron ${isLangMenuOpen ? 'open' : ''}`} />
              </button>

              {isLangMenuOpen && (
                <div className="intel-lang-dropdown editorial-card">
                  {AI_LANGUAGES.map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      className={`intel-lang-option ${currentLanguage === lang.id ? 'active' : ''}`}
                      onClick={() => {
                        setCurrentLanguage(lang.id);
                        setIsLangMenuOpen(false);
                      }}
                    >
                      <span className="lang-opt-flag">{lang.flag}</span>
                      <span className="lang-opt-name">{lang.label}</span>
                      {currentLanguage === lang.id && <Check size={14} className="gold-text" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {messages.length > 0 && (
              <button 
                type="button" 
                className="intel-icon-btn" 
                onClick={clearHistory}
                title="Clear conversation history"
                aria-label="Clear conversation history"
              >
                <RotateCcw size={15} />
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

        {/* 4 Mode Selector Bar */}
        <div className="intel-mode-selector-bar">
          {AI_MODES.map((m) => {
            const Icon = m.icon;
            const isSelected = currentMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                className={`intel-mode-tab ${isSelected ? 'active' : ''}`}
                onClick={() => setCurrentMode(m.id)}
                title={m.desc}
              >
                <Icon size={14} className={isSelected ? 'gold-text' : 'mode-icon'} />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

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
                <Bot size={34} className="gold-text" />
              </div>
              <h3 className="intel-welcome-heading">
                Hey! What are you curious about today?
              </h3>
              <p className="intel-welcome-desc">
                {articleContext 
                  ? `I'm tuned to this dispatch. Ask me to break it down simply, analyze the background, or explain in English, Hindi or Hinglish.` 
                  : `Your smart, no-nonsense news research buddy. Ask for quick facts, deep dives, or straightforward explanations in English, Hindi, or Hinglish.`}
              </p>

              <div className="intel-starters-section">
                <span className="starters-label">SUGGESTED CONVERSATIONS</span>
                <div className="starters-list">
                  {getStarterPrompts().map((chip, idx) => (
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
                    {msg.role === 'assistant' && (
                      <div className="intel-bubble-mode-pill">
                        <span>{AI_MODES.find(m => m.id === msg.mode)?.label || 'Casual'}</span>
                        <span className="dot-sep">&bull;</span>
                        <span>{AI_LANGUAGES.find(l => l.id === msg.language)?.label || 'Auto'}</span>
                      </div>
                    )}

                    <div className="intel-bubble">
                      <div className="intel-bubble-text">
                        {msg.text.split('\n').map((paragraph, pIdx) => {
                          if (!paragraph.trim()) return <br key={pIdx} />;
                          if (paragraph.startsWith('- ') || paragraph.startsWith('* ')) {
                            return (
                              <li key={pIdx} className="intel-bullet-item">
                                {paragraph.replace(/^[-*]\s*/, '')}
                              </li>
                            );
                          }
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
                              <span className="citation-tag">ACCORDING TO:</span>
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
                      <span className="thinking-text">
                        {currentLanguage === 'hinglish' 
                          ? 'InfoBullets Intelligence reporting synthesize kar raha hai...'
                          : currentLanguage === 'hi'
                          ? 'सत्यापित समाचार रिपोर्ट का विश्लेषण किया जा रहा है...'
                          : 'Synthesizing verified reports & context...'}
                      </span>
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
                  <span className="followups-title">
                    {currentLanguage === 'hinglish' 
                      ? 'AUR KYA JAANNA CHAHTE HO?'
                      : currentLanguage === 'hi'
                      ? 'आगे क्या जानना चाहते हैं?'
                      : 'EXPLORE FURTHER:'}
                  </span>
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
            placeholder={
              currentLanguage === 'hinglish'
                ? 'Poocho kuch bhi (e.g. ye news kyun matter karti hai)...'
                : currentLanguage === 'hi'
                ? 'कोई भी प्रश्न पूछें (उदा. इसका क्या प्रभाव होगा)...'
                : articleContext 
                ? "Ask anything about this story..."
                : "Ask about today's news or breaking developments..."
            }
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

export default IntelligenceDrawer;
