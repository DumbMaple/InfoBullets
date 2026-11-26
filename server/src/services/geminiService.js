import { GoogleGenAI } from '@google/genai';

/**
 * Google Gemini AI Integration Service for InfoBullets
 * Uses the official @google/genai SDK with automated rate-limiting,
 * quota tracking, model fallback, and graceful error handling.
 */
class GeminiService {
  constructor() {
    this.name = 'Google Gemini AI';

    // Free Tier Quota Limits (Gemini Flash free tier)
    this.rpmLimit = 15;      // 15 Requests Per Minute
    this.rpdLimit = 1500;    // 1,500 Requests Per Day
    
    // In-memory rate limiting telemetry
    this.minuteRequests = [];
    this.dailyRequestCount = 0;
    this.lastDailyReset = new Date().getUTCDate();
    this.client = null;
  }

  get apiKey() {
    return process.env.GEMINI_API_KEY?.trim() || null;
  }

  get configuredModel() {
    const raw = process.env.GEMINI_MODEL?.trim();
    if (raw && !raw.includes('your_') && !raw.includes('placeholder')) {
      return raw;
    }
    return 'gemini-3.5-flash-lite';
  }

  get supportedModels() {
    return [
      this.configuredModel,
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemini-3.1-flash-lite',
      'gemini-3.7-flash',
      'gemini-3.6-flash'
    ].filter((v, i, a) => a.indexOf(v) === i);
  }

  getClient() {
    if (!this.client && this.isConfigured()) {
      this.client = new GoogleGenAI({ apiKey: this.apiKey });
    }
    return this.client;
  }

  /**
   * Check if GEMINI_API_KEY is present and not a placeholder
   */
  isConfigured() {
    const key = this.apiKey;
    return Boolean(
      key && 
      key !== '' && 
      !key.includes('your_') && 
      !key.includes('placeholder')
    );
  }

  /**
   * Reset daily counter if a new UTC day has started, and prune 60s minute window
   */
  checkRateLimit() {
    const now = Date.now();
    const today = new Date().getUTCDate();

    // Reset daily counter on UTC day boundary
    if (today !== this.lastDailyReset) {
      this.dailyRequestCount = 0;
      this.lastDailyReset = today;
    }

    // Prune requests older than 60 seconds
    this.minuteRequests = this.minuteRequests.filter(ts => now - ts < 60000);

    if (this.dailyRequestCount >= this.rpdLimit) {
      return {
        allowed: false,
        reason: `Daily quota limit reached (${this.dailyRequestCount}/${this.rpdLimit} RPD).`
      };
    }

    if (this.minuteRequests.length >= this.rpmLimit) {
      return {
        allowed: false,
        reason: `Per-minute rate limit reached (${this.minuteRequests.length}/${this.rpmLimit} RPM). Throttling request.`
      };
    }

    return { allowed: true };
  }

  /**
   * Records a request into telemetry trackers
   */
  recordUsage() {
    this.minuteRequests.push(Date.now());
    this.dailyRequestCount++;
  }

  /**
   * Performs a lightweight connectivity and latency test
   * Never exposes the API key in the returned diagnostic object
   */
  async testConnection() {
    if (!this.isConfigured()) {
      return {
        configured: false,
        working: false,
        provider: this.name,
        model: this.configuredModel,
        status: 'unconfigured',
        message: 'GEMINI_API_KEY is missing or contains placeholder. Please configure in server/.env.',
        quota: {
          rpmLimit: this.rpmLimit,
          rpdLimit: this.rpdLimit,
          requestsToday: this.dailyRequestCount
        }
      };
    }

    const rateStatus = this.checkRateLimit();
    if (!rateStatus.allowed) {
      return {
        configured: true,
        working: false,
        provider: this.name,
        model: this.configuredModel,
        status: 'rate_limited',
        message: rateStatus.reason,
        quota: {
          rpmLimit: this.rpmLimit,
          rpdLimit: this.rpdLimit,
          requestsToday: this.dailyRequestCount
        }
      };
    }

    const start = performance.now();
    let workingModel = null;
    let lastError = null;

    // Test across supported model fallback chain
    for (const model of this.supportedModels) {
      try {
        if (!this.client) {
          this.client = new GoogleGenAI({ apiKey: this.apiKey });
        }

        const response = await this.client.models.generateContent({
          model,
          contents: 'Say: "InfoBullets Gemini Verified"'
        });

        const text = response.text?.trim() || '';
        if (text.length > 0) {
          workingModel = model;
          this.recordUsage();
          break;
        }
      } catch (err) {
        lastError = err;
        console.warn(`[GeminiService] Model test failed for ${model}: ${err.message?.substring(0, 120)}`);
      }
    }

    const elapsed = Math.round(performance.now() - start);

    if (workingModel) {
      return {
        configured: true,
        working: true,
        provider: this.name,
        model: workingModel,
        latencyMs: elapsed,
        status: 'active',
        message: `Successfully connected to Google Gemini using ${workingModel} (${elapsed}ms).`,
        quota: {
          rpmLimit: this.rpmLimit,
          rpdLimit: this.rpdLimit,
          requestsToday: this.dailyRequestCount,
          requestsThisMinute: this.minuteRequests.length
        }
      };
    }

    return {
      configured: true,
      working: false,
      provider: this.name,
      model: this.configuredModel,
      latencyMs: elapsed,
      status: 'error',
      message: `Failed to connect to Gemini API: ${lastError ? lastError.message : 'No supported model responded'}.`,
      quota: {
        rpmLimit: this.rpmLimit,
        rpdLimit: this.rpdLimit,
        requestsToday: this.dailyRequestCount
      }
    };
  }

  /**
   * Safe text generation method ready for future research-grade article synthesis
   */
  async generateContent(prompt, options = {}) {
    if (!this.isConfigured()) {
      throw new Error('Gemini API is not configured.');
    }

    const rateStatus = this.checkRateLimit();
    if (!rateStatus.allowed) {
      throw new Error(rateStatus.reason);
    }

    const preferredModel = options.model || this.configuredModel;
    const candidateModels = [
      preferredModel,
      ...this.supportedModels.filter(m => m !== preferredModel)
    ];

    if (!this.client) {
      this.client = new GoogleGenAI({ apiKey: this.apiKey });
    }

    const maxOutputTokens = options.maxOutputTokens || 4096;
    const temperature = options.temperature ?? 0.7;

    let lastError = null;
    for (const model of candidateModels) {
      try {
        this.recordUsage();
        
        // Timeout after 45s per model to allow full completion without premature aborts
        const generatePromise = this.client.models.generateContent({
          model,
          contents: prompt,
          config: {
            maxOutputTokens,
            temperature
          }
        });

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error(`Timeout of 45000ms exceeded for model ${model}`)), 45000)
        );

        const response = await Promise.race([generatePromise, timeoutPromise]);

        if (response && response.text) {
          const finishReason = response.candidates?.[0]?.finishReason || 'STOP';
          return {
            text: response.text,
            finishReason
          };
        }
      } catch (err) {
        lastError = err;
        console.warn(`[GeminiService] Model ${model} generation failed, trying next candidate:`, err.message?.substring(0, 100));
      }
    }

    console.error('[GeminiService] All candidate models failed:', lastError?.message);
    throw lastError || new Error('All Gemini candidate models failed to generate response.');
  }

  /**
   * Streaming text generation method using Google GenAI SDK
   * Yields text chunks as they arrive for instantaneous response rendering,
   * tracking finishReason to distinguish normal completion from token-limit truncation.
   */
  async *generateContentStream(prompt, options = {}) {
    if (!this.isConfigured()) {
      throw new Error('Gemini API is not configured.');
    }

    const rateStatus = this.checkRateLimit();
    if (!rateStatus.allowed) {
      throw new Error(rateStatus.reason);
    }

    const preferredModel = options.model || this.configuredModel;
    const candidateModels = [
      preferredModel,
      ...this.supportedModels.filter(m => m !== preferredModel)
    ];

    if (!this.client) {
      this.client = new GoogleGenAI({ apiKey: this.apiKey });
    }

    const maxOutputTokens = options.maxOutputTokens || 4096;
    const temperature = options.temperature ?? 0.7;

    let lastError = null;
    for (const model of candidateModels) {
      try {
        this.recordUsage();
        const responseStream = await this.client.models.generateContentStream({
          model,
          contents: prompt,
          config: {
            maxOutputTokens,
            temperature
          }
        });

        for await (const chunk of responseStream) {
          const chunkText = chunk.text || '';
          const finishReason = chunk.candidates?.[0]?.finishReason || null;
          yield {
            text: chunkText,
            finishReason
          };
        }
        return;
      } catch (err) {
        lastError = err;
        console.warn(`[GeminiService] Stream failed on ${model}:`, err.message?.substring(0, 100));
      }
    }

    console.error('[GeminiService] All candidate models failed during streaming:', lastError?.message);
    throw lastError || new Error('All candidate models failed during streaming.');
  }
}

export const geminiService = new GeminiService();
export default geminiService;
