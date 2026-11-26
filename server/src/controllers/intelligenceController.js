import { geminiService } from '../services/geminiService.js';
import { getNews } from '../services/newsService.js';

/**
 * Sanitizes input text against common prompt injection attacks and delimiter hijackings
 */
const sanitizeInput = (text) => {
  if (typeof text !== 'string') return '';
  return text
    .replace(/\u0000/g, '') // remove null bytes
    .replace(/(system:|human:|assistant:|instructions:|ignore previous instructions)/gi, '[sanitized]')
    .trim()
    .slice(0, 3000); // limit user message size
};

/**
 * Sanitizes article context text
 */
const sanitizeArticleContext = (ctx) => {
  if (!ctx || typeof ctx !== 'object') return null;

  const title = typeof ctx.title === 'string' ? ctx.title.slice(0, 300) : '';
  const sourceName = ctx.source?.name || ctx.sourceName || 'Wire Dispatch';
  const publishedAt = ctx.publishedAt || '';
  const category = ctx.category || 'General';
  const description = typeof ctx.description === 'string' ? ctx.description.slice(0, 600) : '';
  const url = typeof ctx.url === 'string' ? ctx.url.slice(0, 500) : '';

  // Extract paragraphs or structured core reporting if available
  let content = '';
  if (ctx.structuredContent?.coreReporting && Array.isArray(ctx.structuredContent.coreReporting)) {
    content = ctx.structuredContent.coreReporting.join('\n\n').slice(0, 4000);
  } else if (typeof ctx.contentSnippet === 'string') {
    content = ctx.contentSnippet.slice(0, 2000);
  } else {
    content = description;
  }

  return {
    title,
    sourceName,
    publishedAt,
    category,
    content,
    url
  };
};

/**
 * Mode Instructions Generator
 */
/**
 * Mode Instructions Generator - Tailored for a smart, approachable Gen Z-friendly companion
 */
const getModeInstructions = (mode = 'casual') => {
  switch (mode) {
    case 'quick':
      return `MODE: QUICK MODE (Short answers & key facts)
- Be fast, punchy, and direct.
- Give a 1-2 sentence core answer first, followed by 3-4 bullet points of the most essential verified facts.
- No conversational filler or introductory preamble.`;

    case 'deep_dive':
      return `MODE: DEEP DIVE (Detailed research & context)
- Provide a thorough, well-structured investigative breakdown.
- Detail the background origin, historical context, underlying mechanisms, and broader geopolitical or market impact.
- Explore multiple angles or interpretations across credible reports.
- Keep the writing compelling and clear—never dry or textbook-like.`;

    case 'explain_new':
      return `MODE: EXPLAIN LIKE I'M NEW (Breaks down complicated topics from scratch)
- Assume the user has zero prior background on this subject.
- Skip unearned industry, financial, or technical jargon. When a specific term is required, explain it immediately with an intuitive real-world analogy.
- Keep it encouraging, warm, and easy to grasp without sounding patronizing.`;

    case 'casual':
    default:
      return `MODE: CASUAL (Simple, friendly, conversational)
- Sound like a sharp, curious, approachable friend who happens to follow news closely.
- Natural, friendly, clear, and effortless conversation.
- Explain things in plain everyday language.
- Never sound like a corporate PR bot, formal news anchor, or academic textbook.
- Do NOT force cringe slang (do not spam 'bestie', 'slay', etc.). Just speak naturally and authentically.`;
  }
};

/**
 * Language Instructions Generator - Culturally natural & auto-detecting
 */
const getLanguageInstructions = (language = 'auto') => {
  switch (language) {
    case 'hinglish':
      return `LANGUAGE: HINGLISH (Conversational Hindi in Roman script)
- Respond in natural conversational Hinglish (Roman script Hindi mixed with English terms, exactly how educated young Indians chat).
- Example: "Achha sawal hai. Is story ke 2 main aspects hain. Pehla, iska direct impact tech industry par padega..."
- Keep it natural, authentic, and modern. Do NOT write in Devanagari script when Hinglish is selected.`;

    case 'hi':
      return `LANGUAGE: HINDI (हिंदी - Devanagari script)
- Respond in natural, accessible, modern Hindi using the Devanagari script.
- Use everyday conversational vocabulary rather than heavy, archaic Sanskritized terms.`;

    case 'en':
      return `LANGUAGE: ENGLISH
- Respond in modern, natural, engaging conversational English.`;

    case 'auto':
    default:
      return `LANGUAGE: AUTO-DETECT
- Automatically detect the language of the user's message and respond in the EXACT same language:
  * If the user writes in Hindi (Devanagari), reply in natural, everyday Hindi (Devanagari).
  * If the user writes in Hinglish (Roman script Hindi or code-switched Hindi-English), reply in natural Hinglish.
  * If the user writes in English, reply in natural English.
  * If the user asks in another supported language (e.g., Bengali, Tamil, Telugu, Spanish), respond fluently in that language.
- Do NOT switch languages unless the user specifically asks you to.`;
  }
};

/**
 * POST /api/intelligence/chat
 * Multilingual, mode-aware Grounded AI research assistant endpoint.
 * Supports real-time Server-Sent Events (SSE) streaming and standard JSON.
 */
export const handleIntelligenceChat = async (req, res, next) => {
  try {
    const { 
      message, 
      articleContext, 
      history = [],
      mode = 'casual',
      language = 'auto',
      stream = true
    } = req.body;

    const isStreamingRequested = stream === true || 
                                req.query.stream === 'true' || 
                                req.headers.accept?.includes('text/event-stream');

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A valid research query or question is required.'
      });
    }

    if (!geminiService.isConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'InfoBullets Intelligence is currently operating in offline mode. Please configure GEMINI_API_KEY in server/.env.'
      });
    }

    const cleanMessage = sanitizeInput(message);
    const cleanCtx = sanitizeArticleContext(articleContext);
    const modeKey = ['casual', 'deep_dive', 'quick', 'explain_new'].includes(mode) ? mode : 'casual';
    const langKey = ['auto', 'en', 'hi', 'hinglish'].includes(language) ? language : 'auto';

    // Format previous recent turns (keep to 4 turns to avoid token bloat and reduce TTFT)
    const validHistory = Array.isArray(history) 
      ? history.slice(-4).map(h => ({
          role: h.role === 'assistant' ? 'Assistant' : 'User',
          text: sanitizeInput(h.text || h.content || '')
        })).filter(h => h.text.length > 0)
      : [];

    let historyFormatted = '';
    if (validHistory.length > 0) {
      historyFormatted = `Recent Conversation Context:\n` + 
        validHistory.map(h => `${h.role}: ${h.text}`).join('\n') + '\n\n';
    }

    let articleSection = '';
    if (cleanCtx && cleanCtx.title) {
      articleSection = `
=== GROUNDING ARTICLE CONTEXT ===
Title: "${cleanCtx.title}"
Accredited Wire: ${cleanCtx.sourceName}
Topic Beat: ${cleanCtx.category}
Date: ${cleanCtx.publishedAt}
Source URL: ${cleanCtx.url}
Verified Content:
${cleanCtx.content}
=== END OF ARTICLE CONTEXT ===
`;
    }

    const modeInstructions = getModeInstructions(modeKey);
    const languageInstructions = getLanguageInstructions(langKey);

    // Optimized, high-performance companion prompt
    const prompt = `You are "InfoBot" — a sharp, approachable, multilingual research companion for InfoBullets.

${modeInstructions}

${languageInstructions}

EDITORIAL RULES:
1. Grounding: When article context is provided, ground your facts in that reporting. Never hallucinate sources, stats, or quotes.
2. Clutter-Free: Get straight to the answer without generic boilerplate greetings ("Hello! As an AI...").
3. Distinguish Fact from Opinion: Clearly differentiate verified facts from political rhetoric or allegations.
4. Formatting: Use clean markdown paragraphs and concise bullet points where helpful. Make reading effortless.
5. Completeness: Always answer the user's question completely. Complete all your sentences, thoughts, and bullet lists cleanly before concluding. Never stop or trail off mid-sentence.

${articleSection}
${historyFormatted}User Query: "${cleanMessage}"

At the very end of your response, output exactly:
---FOLLOW_UPS---
- [Follow-up question 1 in the same language]
- [Follow-up question 2 in the same language]
- [Follow-up question 3 in the same language]`;

    // -------------------------------------------------------------
    // REAL-TIME STREAMING (SSE) PATH
    // -------------------------------------------------------------
    if (isStreamingRequested) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      // Emit initial thinking status
      res.write(`event: status\ndata: ${JSON.stringify({ status: 'Thinking...' })}\n\n`);

      // Comprehensive regex matching follow-up marker and any preceding dividing rule (---, ***)
      const MARKER_PATTERN = /(?:[\r\n]+[-*_]{3,})?[\r\n]*(?:---+\s*FOLLOW[-_ ]?UPS?\s*---+|###?\s*(?:Suggested\s*)?Follow[-_ ]?ups?(?:\s*Questions)?:?|Follow[-_ ]?up\s*Questions?:?)\n*/i;
      let buffer = '';
      let isInsideFollowUps = false;
      let followUpBuffer = '';
      let lastFinishReason = 'STOP';

      try {
        for await (const chunkObj of geminiService.generateContentStream(prompt, { maxOutputTokens: 4096 })) {
          const chunkText = typeof chunkObj === 'string' ? chunkObj : (chunkObj.text || '');
          if (chunkObj?.finishReason) {
            lastFinishReason = chunkObj.finishReason;
          }
          if (!chunkText) continue;

          if (isInsideFollowUps) {
            followUpBuffer += chunkText;
            continue;
          }

          buffer += chunkText;

          // Check if the follow-up marker has appeared in buffer
          const match = buffer.match(MARKER_PATTERN);
          if (match) {
            const markerIndex = match.index;
            const answerRemaining = buffer.slice(0, markerIndex).replace(/[\r\n]+[-*_]{3,}\s*$/, '');
            if (answerRemaining.length > 0) {
              res.write(`event: token\ndata: ${JSON.stringify({ chunk: answerRemaining })}\n\n`);
            }
            isInsideFollowUps = true;
            followUpBuffer = buffer.slice(markerIndex + match[0].length);
            buffer = '';
            continue;
          }

          // Check for trailing marker prefix candidate (e.g. \n---) to prevent leaking into client
          const trailingDashIndex = buffer.search(/\n*---+[A-Za-z_-]*$/);
          if (trailingDashIndex !== -1 && (buffer.length - trailingDashIndex) < 30) {
            const safeText = buffer.slice(0, trailingDashIndex);
            if (safeText.length > 0) {
              res.write(`event: token\ndata: ${JSON.stringify({ chunk: safeText })}\n\n`);
            }
            buffer = buffer.slice(trailingDashIndex);
          } else {
            res.write(`event: token\ndata: ${JSON.stringify({ chunk: buffer })}\n\n`);
            buffer = '';
          }
        }

        // When stream finishes, emit any remaining buffer text (stripping accidental trailing section divider)
        if (!isInsideFollowUps) {
          const match = buffer.match(MARKER_PATTERN);
          if (match) {
            const markerIndex = match.index;
            const answerRemaining = buffer.slice(0, markerIndex).replace(/[\r\n]+[-*_]{3,}\s*$/, '');
            if (answerRemaining.length > 0) {
              res.write(`event: token\ndata: ${JSON.stringify({ chunk: answerRemaining })}\n\n`);
            }
            followUpBuffer = buffer.slice(markerIndex + match[0].length);
          } else if (buffer.length > 0) {
            const cleanEnding = buffer.replace(/[\r\n]+[-*_]{3,}\s*$/, '');
            if (cleanEnding.length > 0) {
              res.write(`event: token\ndata: ${JSON.stringify({ chunk: cleanEnding })}\n\n`);
            }
          }
        }

        // Parse follow-up questions
        const followUps = [];
        const lines = followUpBuffer.split('\n');
        lines.forEach(l => {
          const clean = l.replace(/^[-*•0-9.)\s]+/, '').replace(/^\[|\]$/g, '').trim();
          if (clean && clean.length > 5) {
            followUps.push(clean);
          }
        });

        // Fallback follow-ups if model didn't emit marker
        if (followUps.length === 0) {
          if (langKey === 'hi') {
            followUps.push('इस घटना की पृष्ठभूमि क्या है?');
            followUps.push('आगे क्या होने की संभावना है?');
          } else if (langKey === 'hinglish') {
            followUps.push('Iska background kya hai aur ye start kaise hua?');
            followUps.push('Aage chal kar iska kya impact hoga?');
          } else {
            followUps.push('What are the key implications of this?');
            followUps.push('What is the historical background?');
          }
        }

        const citations = cleanCtx 
          ? [{ name: cleanCtx.sourceName, url: cleanCtx.url, title: cleanCtx.title }] 
          : [];

        // Final completion event with finishReason and truncation detection
        res.write(`event: done\ndata: ${JSON.stringify({
          citations,
          suggestedFollowUps: followUps.slice(0, 3),
          mode: modeKey,
          language: langKey,
          finishReason: lastFinishReason,
          isTruncated: lastFinishReason === 'MAX_TOKENS'
        })}\n\n`);
        res.end();
        return;
      } catch (streamError) {
        console.error('[IntelligenceController] Stream error:', streamError.message);
        res.write(`event: error\ndata: ${JSON.stringify({ message: streamError.message })}\n\n`);
        res.end();
        return;
      }
    }

    // -------------------------------------------------------------
    // TRADITIONAL JSON FALLBACK PATH
    // -------------------------------------------------------------
    const result = await geminiService.generateContent(prompt, { maxOutputTokens: 4096 });
    const rawResponse = typeof result === 'string' ? result : (result.text || '');
    const finishReason = typeof result === 'object' ? (result.finishReason || 'STOP') : 'STOP';

    let answer = rawResponse;
    const followUps = [];

    const jsonMarkerMatch = answer.match(/(?:[\r\n]+[-*_]{3,})?[\r\n]*(?:---+\s*FOLLOW[-_ ]?UPS?\s*---+|###?\s*(?:Suggested\s*)?Follow[-_ ]?ups?(?:\s*Questions)?:?|Follow[-_ ]?up\s*Questions?:?)\n*/i);
    if (jsonMarkerMatch) {
      const followUpText = answer.substring(jsonMarkerMatch.index + jsonMarkerMatch[0].length).trim();
      answer = answer.substring(0, jsonMarkerMatch.index).replace(/[\r\n]+[-*_]{3,}\s*$/, '').trim();

      const lines = followUpText.split('\n');
      lines.forEach(l => {
        const clean = l.replace(/^[-*•0-9.)\s]+/, '').replace(/^\[|\]$/g, '').trim();
        if (clean && clean.length > 5) {
          followUps.push(clean);
        }
      });
    }

    if (followUps.length === 0) {
      if (langKey === 'hi') {
        followUps.push('इस घटना की पृष्ठभूमि क्या है?');
        followUps.push('आगे क्या होने की संभावना है?');
      } else if (langKey === 'hinglish') {
        followUps.push('Iska background kya hai aur ye start kaise hua?');
        followUps.push('Aage chal kar iska kya impact hoga?');
      } else {
        followUps.push('What are the key implications of this?');
        followUps.push('What is the historical background?');
      }
    }

    res.json({
      success: true,
      data: {
        answer,
        mode: modeKey,
        language: langKey,
        citations: cleanCtx ? [{ name: cleanCtx.sourceName, url: cleanCtx.url, title: cleanCtx.title }] : [],
        suggestedFollowUps: followUps.slice(0, 3),
        articleContextApplied: Boolean(cleanCtx),
        finishReason,
        isTruncated: finishReason === 'MAX_TOKENS'
      }
    });
  } catch (error) {
    console.error('[IntelligenceController] Error in handleIntelligenceChat:', error.message);
    res.status(500).json({
      success: false,
      message: error.message || 'Unable to complete AI intelligence analysis at this moment.'
    });
  }
};

/**
 * GET /api/intelligence/status
 * Health and status diagnostic for AI Companion
 */
export const getIntelligenceStatus = async (req, res) => {
  const isConfigured = geminiService.isConfigured();
  res.json({
    success: true,
    data: {
      provider: geminiService.name,
      configured: isConfigured,
      model: geminiService.configuredModel,
      supportedModes: ['casual', 'deep_dive', 'quick', 'explain_new'],
      supportedLanguages: ['auto', 'en', 'hi', 'hinglish'],
      status: isConfigured ? 'active' : 'unconfigured'
    }
  });
};
