import geminiService from '../services/geminiService.js';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
  const prompt = `You are an elite investigative editor at InfoBullets, a world-class news portal.
Generate a comprehensive, deep, long-form editorial journalism analysis for the following article:
Title: Germany will host Group A2 leaders Netherlands in their final league-phase fixture of the 2026-27 UEFA Nations League campaign.
Category: sports
Publisher: UEFA Press

Produce a valid JSON object only (enclosed in \`\`\`json ... \`\`\`) with the following fields:
{
  "executiveBriefing": "Rich 2-paragraph executive briefing covering the high-stakes match, standings, and tournament implications.",
  "coreReporting": [
    "Detailed paragraph 1...",
    "Detailed paragraph 2...",
    "Detailed paragraph 3...",
    "Detailed paragraph 4...",
    "Detailed paragraph 5...",
    "Detailed paragraph 6..."
  ],
  "deepAnalysis": [
    "Detailed analysis paragraph 1...",
    "Detailed analysis paragraph 2...",
    "Detailed analysis paragraph 3..."
  ],
  "historicalContext": [
    "Context paragraph 1...",
    "Context paragraph 2..."
  ],
  "timeline": [
    {"phase": "Match Announcement", "detail": "Details..."},
    {"phase": "Ticket Sellout", "detail": "Details..."},
    {"phase": "Training Camp", "detail": "Details..."},
    {"phase": "Match Day", "detail": "Details..."}
  ],
  "verifiedFacts": [
    "Fact 1...",
    "Fact 2...",
    "Fact 3..."
  ],
  "perspectives": [
    {"speaker": "Julian Nagelsmann", "role": "Germany Head Coach", "statement": "..."},
    {"speaker": "Ronald Koeman", "role": "Netherlands Head Coach", "statement": "..."}
  ],
  "sectorImpact": [
    "Sector impact paragraph 1...",
    "Sector impact paragraph 2..."
  ],
  "whatHappensNext": [
    "Step 1...",
    "Step 2..."
  ],
  "takeaways": [
    "Takeaway 1...",
    "Takeaway 2..."
  ],
  "keyEntities": [
    {"name": "Germany National Football Team", "role": "Host Nation / Contender"}
  ]
}
Return only JSON.`;

  try {
    const raw = await geminiService.generateContent(prompt);
    console.log('AI Generation succeeded! Length:', raw.length);
    const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, raw];
    const parsed = JSON.parse(jsonMatch[1]);
    console.log('Parsed successfully! Keys:', Object.keys(parsed));
    console.log('Executive Briefing length:', parsed.executiveBriefing.length);
    console.log('Core Reporting paragraphs:', parsed.coreReporting.length);
  } catch (e) {
    console.error('Error:', e.message);
  }
}
test();

