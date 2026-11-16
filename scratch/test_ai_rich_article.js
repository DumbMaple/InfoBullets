import geminiService from '../server/src/services/geminiService.js';
import dotenv from 'dotenv';
dotenv.config({ path: './server/.env' });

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
    "Paragraph 1 covering the fixture announcement, venue, and stakes...",
    "Paragraph 2 covering tactical setup and squad readiness...",
    "Paragraph 3 covering group dynamics and qualification scenarios...",
    "Paragraph 4 covering key player matchups and injuries...",
    "Paragraph 5 covering tactical schemes and managerial strategies...",
    "Paragraph 6 covering head-to-head recent record..."
  ],
  "deepAnalysis": [
    "In-depth analysis of midfield battle...",
    "In-depth analysis of defensive transitions..."
  ],
  "historicalContext": [
    "Rivalry history between Germany and Netherlands...",
    "Previous UEFA Nations League campaigns..."
  ],
  "timeline": [
    {"phase": "September 2026", "detail": "Opening group fixtures initiated across Group A2."},
    {"phase": "October 2026", "detail": "Reversed reverse fixture ending in intense competition."},
    {"phase": "November 2026", "detail": "Final league-phase encounter scheduled in Germany."}
  ],
  "verifiedFacts": [
    "Germany and Netherlands are separated by only 2 points at the top of Group A2.",
    "The match determines direct advancement to the UEFA Nations League Finals.",
    "Over 75,000 tickets sold out within hours of general sale."
  ],
  "perspectives": [
    {"speaker": "Julian Nagelsmann", "role": "Germany Head Coach", "statement": "Facing the Netherlands on home turf is the ultimate benchmark for our squad."},
    {"speaker": "Ronald Koeman", "role": "Netherlands Head Coach", "statement": "We come to Germany aiming for all three points to secure top spot."}
  ],
  "sectorImpact": [
    "Broadcasting rights and prime-time viewership projections across Europe.",
    "Tournament coefficient rankings and seeding impact for upcoming European Qualifiers."
  ],
  "whatHappensNext": [
    "Squad announcements scheduled 10 days prior to matchday.",
    "Pre-match press conferences and official training sessions.",
    "Nations League Quarter-final draw following the conclusion of Group A."
  ],
  "takeaways": [
    "Winner takes top spot in Group A2 and secures Nations League finals berth.",
    "Historic rivalry brings elite tactical intrigue to the international break."
  ],
  "keyEntities": [
    {"name": "German Football Association (DFB)", "role": "Host Organization"},
    {"name": "Royal Dutch Football Association (KNVB)", "role": "Visiting Federation"}
  ]
}
Return only JSON.`;

  const raw = await geminiService.generateContent(prompt);
  console.log('Raw output sample:\n', raw.slice(0, 400));
}
test();

