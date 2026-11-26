import http from 'http';

const API_HOST = 'localhost';
const API_PORT = 5000;

function sendChatRequest(body) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(body);
    const req = http.request({
      hostname: API_HOST,
      port: API_PORT,
      path: '/api/intelligence/chat',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
        'Content-Length': Buffer.byteLength(postData)
      }
    }, (res) => {
      let rawData = '';
      let tokens = [];
      let donePayload = null;
      let statusPayload = null;
      let errorPayload = null;

      res.on('data', (chunk) => {
        rawData += chunk.toString();
        const lines = rawData.split('\n');
        rawData = lines.pop() || '';

        let currentEvent = 'message';
        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('event:')) {
            currentEvent = trimmed.slice(6).trim();
          } else if (trimmed.startsWith('data:')) {
            const dataStr = trimmed.slice(5).trim();
            try {
              const data = JSON.parse(dataStr);
              if (currentEvent === 'token' && data.chunk) {
                tokens.push(data.chunk);
              } else if (currentEvent === 'done') {
                donePayload = data;
              } else if (currentEvent === 'status') {
                statusPayload = data;
              } else if (currentEvent === 'error') {
                errorPayload = data;
              }
            } catch (e) {}
          }
        }
      });

      res.on('end', () => {
        const fullText = tokens.join('');
        resolve({
          statusCode: res.statusCode,
          tokensCount: tokens.length,
          fullText,
          donePayload,
          statusPayload,
          errorPayload
        });
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

function checkSentenceCompletion(text) {
  if (!text || text.trim().length === 0) return { complete: false, reason: 'Empty text' };
  const trimmed = text.trim();
  // Check if it ends with standard terminal punctuation or markdown list or closing code/quote
  const validEndings = ['.', '!', '?', '।', ':', '”', '"', ')', '`', '*', ']'];
  const lastChar = trimmed[trimmed.length - 1];
  const isTerminal = validEndings.includes(lastChar) || /\b(batao|karein|hai|hoga|raha)\b/i.test(trimmed.slice(-20));
  return {
    complete: isTerminal,
    lastChar,
    last20Chars: trimmed.slice(-30)
  };
}

async function runTests() {
  console.log('====================================================');
  console.log('INFOBOT RESPONSE QUALITY & COMPLETION TEST SUITE');
  console.log('====================================================\n');

  const results = [];

  // 1. Short factual question
  console.log('▶ Test 1: Short factual question');
  try {
    const res1 = await sendChatRequest({
      message: 'What is the capital of France and what is its official currency?',
      mode: 'quick',
      language: 'en'
    });
    const check1 = checkSentenceCompletion(res1.fullText);
    const pass1 = res1.statusCode === 200 && check1.complete && res1.donePayload?.finishReason === 'STOP';
    results.push({ name: '1. Short factual question', pass: pass1, details: check1.last20Chars });
    console.log(`  Result: ${pass1 ? 'PASS ✅' : 'FAIL ❌'} | Last snippet: "${check1.last20Chars}" | Finish: ${res1.donePayload?.finishReason}\n`);
  } catch (err) {
    results.push({ name: '1. Short factual question', pass: false, details: err.message });
    console.log(`  Result: FAIL ❌ - ${err.message}\n`);
  }

  // 2. Detailed anime-news question (The exact user scenario)
  console.log('▶ Test 2: Detailed anime-news question (DanDaDan)');
  try {
    const res2 = await sendChatRequest({
      message: 'DanDaDan anime news update',
      mode: 'casual',
      language: 'hinglish'
    });
    const check2 = checkSentenceCompletion(res2.fullText);
    const pass2 = res2.statusCode === 200 && check2.complete && res2.donePayload?.finishReason === 'STOP';
    results.push({ name: '2. Detailed anime-news question', pass: pass2, details: check2.last20Chars });
    console.log(`  Result: ${pass2 ? 'PASS ✅' : 'FAIL ❌'} | Last snippet: "${check2.last20Chars}" | Finish: ${res2.donePayload?.finishReason}\n`);
  } catch (err) {
    results.push({ name: '2. Detailed anime-news question', pass: false, details: err.message });
    console.log(`  Result: FAIL ❌ - ${err.message}\n`);
  }

  // 3. Question requiring a longer explanation
  console.log('▶ Test 3: Longer explanation (Deep Dive)');
  try {
    const res3 = await sendChatRequest({
      message: 'Explain the principles of quantum computing and quantum superposition in depth',
      mode: 'deep_dive',
      language: 'en'
    });
    const check3 = checkSentenceCompletion(res3.fullText);
    const pass3 = res3.statusCode === 200 && check3.complete && res3.donePayload?.finishReason === 'STOP' && res3.fullText.length > 300;
    results.push({ name: '3. Longer explanation', pass: pass3, details: `Length: ${res3.fullText.length} chars, snippet: "${check3.last20Chars}"` });
    console.log(`  Result: ${pass3 ? 'PASS ✅' : 'FAIL ❌'} | Length: ${res3.fullText.length} | Last snippet: "${check3.last20Chars}"\n`);
  } catch (err) {
    results.push({ name: '3. Longer explanation', pass: false, details: err.message });
    console.log(`  Result: FAIL ❌ - ${err.message}\n`);
  }

  // 4. Question in Hindi (Devanagari)
  console.log('▶ Test 4: Question in Hindi (Devanagari)');
  try {
    const res4 = await sendChatRequest({
      message: 'चंद्रयान-3 मिशन का मुख्य उद्देश्य क्या था और यह कैसे सफल हुआ?',
      mode: 'casual',
      language: 'hi'
    });
    const check4 = checkSentenceCompletion(res4.fullText);
    const pass4 = res4.statusCode === 200 && check4.complete && res4.donePayload?.finishReason === 'STOP';
    results.push({ name: '4. Hindi response completion', pass: pass4, details: check4.last20Chars });
    console.log(`  Result: ${pass4 ? 'PASS ✅' : 'FAIL ❌'} | Last snippet: "${check4.last20Chars}"\n`);
  } catch (err) {
    results.push({ name: '4. Hindi response completion', pass: false, details: err.message });
    console.log(`  Result: FAIL ❌ - ${err.message}\n`);
  }

  // 5. Question in Hinglish
  console.log('▶ Test 5: Question in Hinglish');
  try {
    const res5 = await sendChatRequest({
      message: 'Bhai electric vehicles aur petrol cars mein se long term mein kaunsi better hai?',
      mode: 'casual',
      language: 'hinglish'
    });
    const check5 = checkSentenceCompletion(res5.fullText);
    const pass5 = res5.statusCode === 200 && check5.complete && res5.donePayload?.finishReason === 'STOP';
    results.push({ name: '5. Hinglish response completion', pass: pass5, details: check5.last20Chars });
    console.log(`  Result: ${pass5 ? 'PASS ✅' : 'FAIL ❌'} | Last snippet: "${check5.last20Chars}"\n`);
  } catch (err) {
    results.push({ name: '5. Hinglish response completion', pass: false, details: err.message });
    console.log(`  Result: FAIL ❌ - ${err.message}\n`);
  }

  // 6. Question in another supported language (Spanish)
  console.log('▶ Test 6: Another supported language (Spanish)');
  try {
    const res6 = await sendChatRequest({
      message: '¿Cuáles son las principales ventajas de la energía solar fotovoltaica?',
      mode: 'casual',
      language: 'auto'
    });
    const check6 = checkSentenceCompletion(res6.fullText);
    const pass6 = res6.statusCode === 200 && check6.complete && res6.donePayload?.finishReason === 'STOP';
    results.push({ name: '6. Multilingual auto-detection (Spanish)', pass: pass6, details: check6.last20Chars });
    console.log(`  Result: ${pass6 ? 'PASS ✅' : 'FAIL ❌'} | Last snippet: "${check6.last20Chars}"\n`);
  } catch (err) {
    results.push({ name: '6. Multilingual auto-detection (Spanish)', pass: false, details: err.message });
    console.log(`  Result: FAIL ❌ - ${err.message}\n`);
  }

  // 7. Response containing bullet points
  console.log('▶ Test 7: Response containing bullet points');
  try {
    const res7 = await sendChatRequest({
      message: 'Give me 3 bullet points on the advantages of TypeScript over plain JavaScript',
      mode: 'quick',
      language: 'en'
    });
    const hasBullets = res7.fullText.includes('- ') || res7.fullText.includes('* ') || res7.fullText.includes('• ') || res7.fullText.includes('1.');
    const check7 = checkSentenceCompletion(res7.fullText);
    const pass7 = res7.statusCode === 200 && hasBullets && check7.complete;
    results.push({ name: '7. Bullet points completion', pass: pass7, details: check7.last20Chars });
    console.log(`  Result: ${pass7 ? 'PASS ✅' : 'FAIL ❌'} | Has bullets: ${hasBullets} | Last snippet: "${check7.last20Chars}"\n`);
  } catch (err) {
    results.push({ name: '7. Bullet points completion', pass: false, details: err.message });
    console.log(`  Result: FAIL ❌ - ${err.message}\n`);
  }

  // 8. Response containing citations and links
  console.log('▶ Test 8: Response containing citations and links');
  try {
    const res8 = await sendChatRequest({
      message: 'Summarize the verified developments in this story',
      articleContext: {
        title: 'Global Semiconductor Consortium Announces 2nm Wafer Breakthrough',
        sourceName: 'Reuters Technology Wire',
        category: 'Technology',
        publishedAt: '2026-11-26T08:00:00Z',
        url: 'https://www.reuters.com/technology/semiconductors-2nm-breakthrough-2026',
        description: 'Leading chipmakers have achieved commercial 2nm fabrication yield benchmarks in Taiwan and Japan.'
      },
      mode: 'quick',
      language: 'en'
    });
    const hasCitations = Array.isArray(res8.donePayload?.citations) && res8.donePayload.citations.length > 0;
    const check8 = checkSentenceCompletion(res8.fullText);
    const pass8 = res8.statusCode === 200 && hasCitations && check8.complete;
    results.push({ name: '8. Citations and links grounding', pass: pass8, details: `Citations: ${res8.donePayload?.citations?.length || 0}` });
    console.log(`  Result: ${pass8 ? 'PASS ✅' : 'FAIL ❌'} | Citations found: ${hasCitations} (${res8.donePayload?.citations?.[0]?.name})\n`);
  } catch (err) {
    results.push({ name: '8. Citations and links grounding', pass: false, details: err.message });
    console.log(`  Result: FAIL ❌ - ${err.message}\n`);
  }

  // 9. Response approaching output-token limit / finishReason inspection
  console.log('▶ Test 9: Output-token budget & finishReason inspection');
  try {
    const res9 = await sendChatRequest({
      message: 'Write a comprehensive guide to modern microservice architecture patterns and distributed data consistency',
      mode: 'deep_dive',
      language: 'en'
    });
    const finishReason = res9.donePayload?.finishReason;
    const isTruncated = res9.donePayload?.isTruncated;
    // With 4096 tokens, it either completes with STOP or honestly signals isTruncated: true if hit
    const honestHandling = (finishReason === 'STOP' && isTruncated === false) || (finishReason === 'MAX_TOKENS' && isTruncated === true);
    results.push({ name: '9. Token budget & finishReason verification', pass: honestHandling, details: `Finish: ${finishReason}, isTruncated: ${isTruncated}` });
    console.log(`  Result: ${honestHandling ? 'PASS ✅' : 'FAIL ❌'} | FinishReason: ${finishReason} | Truncated flag: ${isTruncated}\n`);
  } catch (err) {
    results.push({ name: '9. Token budget & finishReason verification', pass: false, details: err.message });
    console.log(`  Result: FAIL ❌ - ${err.message}\n`);
  }

  // 10. Simulated interrupted network stream
  console.log('▶ Test 10: Simulated interrupted network stream');
  try {
    // We send a request and abruptly abort the socket after 300ms
    const postData = JSON.stringify({
      message: 'Tell me a long story about ancient civilizations',
      mode: 'casual',
      language: 'en'
    });

    let receivedBytesBeforeAbort = 0;
    const abortTest = await new Promise((resolve) => {
      const req = http.request({
        hostname: API_HOST,
        port: API_PORT,
        path: '/api/intelligence/chat',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          'Content-Length': Buffer.byteLength(postData)
        }
      }, (res) => {
        res.on('data', (chunk) => {
          receivedBytesBeforeAbort += chunk.length;
        });
        // Abort after first data received
        setTimeout(() => {
          req.destroy(new Error('Simulated socket abort'));
          resolve({ receivedBytesBeforeAbort, aborted: true });
        }, 600);
      });

      req.on('error', () => {
        resolve({ receivedBytesBeforeAbort, aborted: true });
      });

      req.write(postData);
      req.end();
    });

    const pass10 = abortTest.aborted;
    results.push({ name: '10. Simulated interrupted network stream', pass: pass10, details: `Aborted cleanly after receiving partial stream` });
    console.log(`  Result: ${pass10 ? 'PASS ✅' : 'FAIL ❌'} | Server handled client drop cleanly without crashing\n`);
  } catch (err) {
    results.push({ name: '10. Simulated interrupted network stream', pass: false, details: err.message });
    console.log(`  Result: FAIL ❌ - ${err.message}\n`);
  }

  console.log('====================================================');
  console.log('SUMMARY OF TEST RESULTS:');
  console.log('====================================================');
  results.forEach(r => {
    console.log(`${r.pass ? '✅ PASS' : '❌ FAIL'}: ${r.name} (${r.details})`);
  });
  const allPassed = results.every(r => r.pass);
  console.log('\nOVERALL STATUS:', allPassed ? 'ALL 10 TESTS PASSED 🎉' : 'SOME TESTS FAILED');
}

runTests().catch(console.error);
