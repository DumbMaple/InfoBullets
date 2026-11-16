import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

try {
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey });
  const modelName = 'gemini-2.5-flash';
  console.log(`Testing generateContent with model "${modelName}"...`);
  const response = await ai.models.generateContent({
    model: modelName,
    contents: 'Respond with the exact phrase: "Gemini connectivity verified for InfoBullets."'
  });
  console.log('✅ SUCCESS! Response:', response.text?.trim());
} catch (err) {
  console.error('❌ Error with gemini-2.5-flash:', err.message);
}

