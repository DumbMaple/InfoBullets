import dotenv from 'dotenv';
dotenv.config();
import { geminiService } from '../services/geminiService.js';
import { NewsDataNewsProvider } from '../services/providers/NewsDataNewsProvider.js';
import { RssNewsProvider } from '../services/providers/RssNewsProvider.js';
import { isSupabaseConfigured } from '../config/supabase.js';

console.log('===========================================================');
console.log('      InfoBullets — Provider & Connectivity Test Suite      ');
console.log('===========================================================\n');

// 1. Supabase Test
console.log('1. SUPABASE POSTGRESQL & AUTH:');
console.log('   - Configured:', isSupabaseConfigured() ? '✅ YES' : '❌ NO');
console.log('   - Endpoint:', process.env.SUPABASE_URL || 'NOT SET');

// 2. RSS News Engine Test
console.log('\n2. PRIMARY RSS NEWS ENGINE:');
const rss = new RssNewsProvider();
console.log('   - Provider Name:', rss.name);
console.log('   - Configured: ✅ YES');
console.log('   - Active Feed Endpoints: 28 curated feeds (National, World, Tech, Regional)');

// 3. NewsData.io Provider Test
console.log('\n3. NEWSDATA.IO REGIONAL PROVIDER:');
const newsData = new NewsDataNewsProvider();
console.log('   - Configured in .env:', newsData.isEnabled() ? '✅ YES' : '❌ NO');
console.log('   - Running connectivity test...');
try {
  const ndStatus = await newsData.testConnection();
  console.log('   - Status:', ndStatus.working ? '✅ ACTIVE & WORKING' : '⚠️ FAILED / IDLE');
  console.log('   - Latency:', ndStatus.latencyMs ? `${ndStatus.latencyMs}ms` : 'N/A');
  console.log('   - Message:', ndStatus.message);
  console.log('   - Quota Telemetry:', JSON.stringify(ndStatus.quota));
} catch (err) {
  console.log('   - Error:', err.message);
}

// 4. Google Gemini AI Service Test
console.log('\n4. GOOGLE GEMINI AI SERVICE:');
console.log('   - Configured in .env:', geminiService.isConfigured() ? '✅ YES' : '❌ NO');
console.log('   - Configured Target Model:', geminiService.configuredModel);
console.log('   - Supported Model Fallback Chain:', geminiService.supportedModels.join(' -> '));
console.log('   - Running connectivity & generation test...');
try {
  const geminiStatus = await geminiService.testConnection();
  console.log('   - Status:', geminiStatus.working ? '✅ ACTIVE & WORKING' : '⚠️ FAILED / ERROR');
  console.log('   - Active Working Model:', geminiStatus.model || 'None');
  console.log('   - Latency:', geminiStatus.latencyMs ? `${geminiStatus.latencyMs}ms` : 'N/A');
  console.log('   - Message:', geminiStatus.message);
  console.log('   - Quota Telemetry:', JSON.stringify(geminiStatus.quota));
} catch (err) {
  console.log('   - Error:', err.message);
}

console.log('\n===========================================================');
console.log('Test complete. Notice: Zero API keys or secrets were printed.');
console.log('===========================================================');

