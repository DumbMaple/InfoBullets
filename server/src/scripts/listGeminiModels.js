import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

try {
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey });
  console.log('Listing available models for this API key via @google/genai:');
  const response = await ai.models.list();
  console.log('Models response type:', typeof response);
  if (response && response.models) {
    console.log('Found models:', response.models.length);
    response.models.slice(0, 15).forEach(m => console.log(' -', m.name));
  } else if (Symbol.asyncIterator in Object(response)) {
    const list = [];
    for await (const m of response) {
      list.push(m.name);
    }
    console.log(`Found ${list.length} models:`, list.slice(0, 15));
  } else {
    console.log('Raw list response:', response);
  }
} catch (err) {
  console.error('List models error:', err.message);
}

