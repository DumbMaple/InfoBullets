import 'dotenv/config';
import { getSupabaseAdmin } from '../config/supabase.js';

console.log('='.repeat(70));
console.log('🌐 InfoBullets Frontend-Backend Full Integration & Persistence Test');
console.log('='.repeat(70));

const FRONTEND_ORIGIN = 'http://localhost:5173';
const admin = getSupabaseAdmin();

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const runIntegrationTest = async () => {
  let createdUserId = null;
  const testEmail = `frontend_test_${Date.now()}@infobullets.local`;
  const testPassword = 'TestPassword123!';

  try {
    // 1. Verify Frontend Web Server
    console.log('\n[Step 1] Verifying Frontend Dev Server & HTML Delivery...');
    const htmlRes = await fetch(`${FRONTEND_ORIGIN}/`);
    if (!htmlRes.ok) throw new Error(`Frontend server returned status ${htmlRes.status}`);
    const htmlText = await htmlRes.text();
    if (!htmlText.includes('InfoBullets') && !htmlText.includes('root')) {
      throw new Error('Frontend index.html unexpected response');
    }
    console.log('  ✓ Vite server running at http://localhost:5173/ delivering HTML entry point');

    // 2. Verify Vite API Proxy
    console.log('\n[Step 2] Verifying Vite API Proxy (/api -> http://localhost:5000)...');
    const proxyRes = await fetch(`${FRONTEND_ORIGIN}/api/health`);
    if (!proxyRes.ok) throw new Error(`Vite proxy health check failed: status ${proxyRes.status}`);
    const healthJson = await proxyRes.json();
    if (!healthJson.database?.isConnected) {
      throw new Error(`Database connection via proxy not ready: ${JSON.stringify(healthJson.database)}`);
    }
    console.log('  ✓ Proxy verified: /api/health returned 200 OK with persistent-supabase active');

    // 3. Ingest/Fetch Live News Articles
    console.log('\n[Step 3] Fetching live news articles to obtain real article IDs...');
    const newsRes = await fetch(`${FRONTEND_ORIGIN}/api/news?category=all&limit=5`);
    if (!newsRes.ok) throw new Error(`Failed to fetch news: status ${newsRes.status}`);
    const newsData = await newsRes.json();
    const articles = newsData.data?.articles || [];
    if (articles.length === 0) throw new Error('No articles returned from news feed');
    const targetArticle = articles[0];
    console.log(`  ✓ Retrieved article: "${targetArticle.title.substring(0, 45)}..." [ID: ${targetArticle.id}]`);

    // 4. User Registration via Frontend Endpoint
    console.log('\n[Step 4] Registering new test user via /api/auth/register...');
    const regRes = await fetch(`${FRONTEND_ORIGIN}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Frontend Verifier',
        email: testEmail,
        password: testPassword
      })
    });
    const regJson = await regRes.json();
    if (!regRes.ok || !regJson.success) {
      throw new Error(`Registration failed: ${regJson.message || regRes.statusText}`);
    }
    createdUserId = regJson.user.id;
    let userToken = regJson.token;
    console.log(`  ✓ Registered user "${regJson.user.name}" with UUID: ${createdUserId}`);

    // Wait 500ms for Supabase Auth consistency
    await delay(500);

    // 5. Test Upvoting
    console.log('\n[Step 5] Simulating Upvote (+1) click on article...');
    const upvoteRes = await fetch(`${FRONTEND_ORIGIN}/api/votes/${targetArticle.id}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`
      },
      body: JSON.stringify({ direction: 1 })
    });
    const upvoteJson = await upvoteRes.json();
    if (!upvoteRes.ok || !upvoteJson.success) throw new Error(`Upvote failed: ${upvoteJson.message}`);
    if (upvoteJson.userVote !== 1 || upvoteJson.upvotes < 1) {
      throw new Error(`Upvote count mismatch: upvotes=${upvoteJson.upvotes}, userVote=${upvoteJson.userVote}`);
    }
    console.log(`  ✓ Upvote registered: upvotes=${upvoteJson.upvotes}, downvotes=${upvoteJson.downvotes}, userVote=${upvoteJson.userVote}`);

    // 6. Test Switching Vote to Downvote (-1)
    console.log('\n[Step 6] Simulating Downvote (-1) click on same article (Vote Switch)...');
    const downvoteRes = await fetch(`${FRONTEND_ORIGIN}/api/votes/${targetArticle.id}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`
      },
      body: JSON.stringify({ direction: -1 })
    });
    const downvoteJson = await downvoteRes.json();
    if (!downvoteRes.ok || !downvoteJson.success) throw new Error(`Downvote switch failed: ${downvoteJson.message}`);
    if (downvoteJson.userVote !== -1 || downvoteJson.downvotes < 1) {
      throw new Error(`Downvote switch mismatch: downvotes=${downvoteJson.downvotes}, userVote=${downvoteJson.userVote}`);
    }
    console.log(`  ✓ Vote switched to Downvote: upvotes=${downvoteJson.upvotes}, downvotes=${downvoteJson.downvotes}, userVote=${downvoteJson.userVote}`);

    // 7. Test Clicking Same Vote to Remove It (Toggle to 0)
    console.log('\n[Step 7] Simulating clicking Downvote again to Remove Vote (Toggle 0)...');
    const removeVoteRes = await fetch(`${FRONTEND_ORIGIN}/api/votes/${targetArticle.id}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`
      },
      body: JSON.stringify({ direction: 0 })
    });
    const removeVoteJson = await removeVoteRes.json();
    if (!removeVoteRes.ok || !removeVoteJson.success) throw new Error(`Vote removal failed: ${removeVoteJson.message}`);
    if (removeVoteJson.userVote !== 0) {
      throw new Error(`Vote removal mismatch: expected userVote 0, got ${removeVoteJson.userVote}`);
    }
    console.log(`  ✓ Vote removed cleanly: upvotes=${removeVoteJson.upvotes}, downvotes=${removeVoteJson.downvotes}, userVote=${removeVoteJson.userVote}`);

    // Re-cast upvote for persistence testing
    await fetch(`${FRONTEND_ORIGIN}/api/votes/${targetArticle.id}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`
      },
      body: JSON.stringify({ direction: 1 })
    });

    // 8. Test Subscribing to Topic
    console.log('\n[Step 8] Simulating Subscribing to Topic "Artificial Intelligence" (ai)...');
    const subRes = await fetch(`${FRONTEND_ORIGIN}/api/topics/subscribe`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`
      },
      body: JSON.stringify({
        topicId: 'ai',
        topicLabel: 'Artificial Intelligence',
        category: 'technology'
      })
    });
    const subJson = await subRes.json();
    if (!subRes.ok || !subJson.success) throw new Error(`Subscribe failed: ${subJson.message}`);
    console.log(`  ✓ Subscribed to topic: "${subJson.subscription.topicLabel}" (isNew: ${subJson.isNew})`);

    // 9. Simulate Page Refresh (Re-fetching data as frontend mounts)
    console.log('\n[Step 9] Simulating Browser Page Refresh...');
    console.log('  - Re-fetching user topic subscriptions (/api/topics/subscriptions)...');
    const refreshSubsRes = await fetch(`${FRONTEND_ORIGIN}/api/topics/subscriptions`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const refreshSubsJson = await refreshSubsRes.json();
    const hasAiSub = refreshSubsJson.subscriptions?.some((s) => s.topicId === 'ai');
    if (!hasAiSub) throw new Error('Topic subscription was lost after refresh simulation');
    console.log(`  ✓ Page refresh verified: Found ${refreshSubsJson.subscriptions.length} persistent subscriptions (including "ai")`);

    console.log('  - Re-fetching batch votes for articles (/api/votes/batch)...');
    const refreshVotesRes = await fetch(`${FRONTEND_ORIGIN}/api/votes/batch?ids=${targetArticle.id}`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const refreshVotesJson = await refreshVotesRes.json();
    const articleVoteData = refreshVotesJson.votes?.[targetArticle.id];
    if (!articleVoteData || articleVoteData.userVote !== 1) {
      throw new Error(`Persistent vote lost on refresh: ${JSON.stringify(articleVoteData)}`);
    }
    console.log(`  ✓ Page refresh verified: Article [${targetArticle.id}] preserved userVote=1 and upvotes=${articleVoteData.upvotes}`);

    // 10. Simulate Logout & Re-login
    console.log('\n[Step 10] Simulating Logout & Re-login...');
    // Clear token in simulation, then login
    userToken = null;
    const loginRes = await fetch(`${FRONTEND_ORIGIN}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword
      })
    });
    const loginJson = await loginRes.json();
    if (!loginRes.ok || !loginJson.success) throw new Error(`Login failed: ${loginJson.message}`);
    userToken = loginJson.token;
    console.log(`  ✓ Re-authenticated successfully. Retrieved fresh token for ${loginJson.user.email}`);

    // Verify restored subscriptions and votes with new session
    const relogSubsRes = await fetch(`${FRONTEND_ORIGIN}/api/topics/subscriptions`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const relogSubsJson = await relogSubsRes.json();
    if (!relogSubsJson.subscriptions?.some((s) => s.topicId === 'ai')) {
      throw new Error('Subscriptions not restored after login');
    }
    console.log('  ✓ Verified: Followed topics restored upon re-login');

    const relogVotesRes = await fetch(`${FRONTEND_ORIGIN}/api/votes/batch?ids=${targetArticle.id}`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const relogVotesJson = await relogVotesRes.json();
    if (relogVotesJson.votes?.[targetArticle.id]?.userVote !== 1) {
      throw new Error('User vote state not restored after login');
    }
    console.log('  ✓ Verified: Active vote state (+1) restored upon re-login');

    // 11. Test Unsubscribing
    console.log('\n[Step 11] Simulating Unsubscribing from "ai"...');
    const unsubRes = await fetch(`${FRONTEND_ORIGIN}/api/topics/unsubscribe/ai`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const unsubJson = await unsubRes.json();
    if (!unsubRes.ok || !unsubJson.success) throw new Error(`Unsubscribe failed: ${unsubJson.message}`);
    console.log(`  ✓ Successfully unsubscribed from topic: ${unsubJson.unsubscribedTopicId}`);

    const finalSubsRes = await fetch(`${FRONTEND_ORIGIN}/api/topics/subscriptions`, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    const finalSubsJson = await finalSubsRes.json();
    if (finalSubsJson.subscriptions?.length !== 0) {
      throw new Error('Subscription was not removed completely');
    }
    console.log('  ✓ Verified: 0 subscriptions remaining for user');

    console.log('\n' + '='.repeat(70));
    console.log('🎉 FULL INTEGRATION VERIFICATION PASSED: 100% SUCCESS');
    console.log('='.repeat(70) + '\n');
  } catch (err) {
    console.error(`\n❌ INTEGRATION TEST FAILED: ${err.message}`);
  } finally {
    if (createdUserId && admin) {
      console.log('[Cleanup] Cleaning up integration test data in Supabase...');
      await admin.from('article_votes').delete().eq('user_id', createdUserId);
      await admin.from('topic_subscriptions').delete().eq('user_id', createdUserId);
      await admin.auth.admin.deleteUser(createdUserId);
      console.log('✅ Integration test user and votes cleaned up.\n');
    }
  }
};

runIntegrationTest();

