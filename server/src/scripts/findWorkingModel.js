import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

try {
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey });

  const candidateModels = [
    'gemini-3.8-flash',
    'gemini-3.5-flash',
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash-lite'
  ];

  for (const model of candidateModels) {
    try {
      console.log(`\nTesting "${model}"...`);
      const response = await ai.models.generateContent({
        model,
        contents: 'Say: "InfoBullets Gemini Ready"'
      });
      console.log(`✅ [${model}] SUCCESS:`, response.text?.trim());
      break;
    } catch (e) {
      console.log(`❌ [${model}] Failed:`, e.message?.substring(0, 150));
    }
  }
} catch (err) {
  console.error('Fatal:', err.message);
}

