import dotenv from 'dotenv';
dotenv.config();

console.log('Testing Gemini API Connectivity...');

const apiKey = process.env.GEMINI_API_KEY;
let rawModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
if (!rawModel || rawModel.includes('your_') || rawModel.includes('placeholder')) {
  console.log(`ℹ️ Configured GEMINI_MODEL (${rawModel}) is a placeholder. Using fallback 'gemini-1.5-flash'.`);
  rawModel = 'gemini-1.5-flash';
}

console.log('Target model:', rawModel);
console.log('Is API key set?:', Boolean(apiKey && !apiKey.includes('your_')));

if (!apiKey || apiKey.includes('your_')) {
  console.log('⚠️ GEMINI_API_KEY is not configured or is a placeholder.');
  process.exit(0);
}

// 1. Test with @google/genai
console.log('\n--- Test 1: @google/genai ---');
try {
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: rawModel,
    contents: 'Respond with the word "PONG" only.'
  });
  console.log('✅ @google/genai Success! Response:', response.text?.trim() || response.candidates?.[0]?.content?.parts?.[0]?.text?.trim());
} catch (err) {
  console.log('❌ @google/genai error:', err.message);
}

// 2. Test with @google/generative-ai
console.log('\n--- Test 2: @google/generative-ai ---');
try {
  const { GoogleGenerativeAI } = await import('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: rawModel });
  const result = await model.generateContent('Respond with the word "PONG" only.');
  const text = result.response.text();
  console.log('✅ @google/generative-ai Success! Response:', text.trim());
} catch (err) {
  console.log('❌ @google/generative-ai error:', err.message);
}

