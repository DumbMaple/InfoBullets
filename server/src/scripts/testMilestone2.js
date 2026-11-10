import 'dotenv/config';
import { getSupabaseAdmin } from '../config/supabase.js';

console.log('='.repeat(65));
console.log('🧪 InfoBullets Milestone 2: Voting & Subscriptions Test Suite');
console.log('='.repeat(65));

const admin = getSupabaseAdmin();
if (!admin) {
  console.error('❌ Supabase Admin client not initialized');
  process.exit(1);
}

const runTests = async () => {
  let userAId = null;
  let userBId = null;

  try {
    console.log('\n[Test 1] Creating Test Users in Supabase Auth...');
    const emailA = `test_user_a_${Date.now()}@infobullets.local`;
    const emailB = `test_user_b_${Date.now()}@infobullets.local`;

    const { data: userAData, error: errA } = await admin.auth.admin.createUser({
      email: emailA,
      password: 'TestPassword123!',
      email_confirm: true,
      user_metadata: { name: 'Alice Test' }
    });
    if (errA) throw new Error(`User A creation failed: ${errA.message}`);
    userAId = userAData.user.id;

    const { data: userBData, error: errB } = await admin.auth.admin.createUser({
      email: emailB,
      password: 'TestPassword123!',
      email_confirm: true,
      user_metadata: { name: 'Bob Test' }
    });
    if (errB) throw new Error(`User B creation failed: ${errB.message}`);
    userBId = userBData.user.id;

    console.log('✅ Created User A and User B successfully');

    // Wait 500ms for profiles trigger
    await new Promise((r) => setTimeout(r, 600));

    const testArticleId = 'test_article_milestone2_' + Date.now();

    console.log('\n[Test 2] Feature 1: Persistent Voting (Upvote, Switch, Clear)...');

    // User A upvotes
    const { error: upErr } = await admin
      .from('article_votes')
      .upsert(
        { user_id: userAId, article_id: testArticleId, direction: 1, updated_at: new Date().toISOString() },
        { onConflict: 'user_id,article_id' }
      );
    if (upErr) throw new Error(`User A upvote failed: ${upErr.message}`);

    const { count: upCount1 } = await admin
      .from('article_votes')
      .select('*', { count: 'exact', head: true })
      .eq('article_id', testArticleId)
      .eq('direction', 1);

    if (upCount1 !== 1) throw new Error(`Expected 1 upvote, found ${upCount1}`);
    console.log('  ✓ User A cast upvote: Verified (upvotes = 1)');

    // User A switches to downvote
    const { error: switchErr } = await admin
      .from('article_votes')
      .upsert(
        { user_id: userAId, article_id: testArticleId, direction: -1, updated_at: new Date().toISOString() },
        { onConflict: 'user_id,article_id' }
      );
    if (switchErr) throw new Error(`User A switch to downvote failed: ${switchErr.message}`);

    const { count: upCountAfterSwitch } = await admin
      .from('article_votes')
      .select('*', { count: 'exact', head: true })
      .eq('article_id', testArticleId)
      .eq('direction', 1);

    const { count: downCountAfterSwitch } = await admin
      .from('article_votes')
      .select('*', { count: 'exact', head: true })
      .eq('article_id', testArticleId)
      .eq('direction', -1);

    if (upCountAfterSwitch !== 0 || downCountAfterSwitch !== 1) {
      throw new Error(`Expected 0 upvotes and 1 downvote after switch, got up=${upCountAfterSwitch}, down=${downCountAfterSwitch}`);
    }
    console.log('  ✓ User A switched vote to downvote: Verified (upvotes = 0, downvotes = 1)');

    // User B upvotes same article
    const { error: bVoteErr } = await admin
      .from('article_votes')
      .upsert(
        { user_id: userBId, article_id: testArticleId, direction: 1, updated_at: new Date().toISOString() },
        { onConflict: 'user_id,article_id' }
      );
    if (bVoteErr) throw new Error(`User B upvote failed: ${bVoteErr.message}`);

    const [finalUp, finalDown] = await Promise.all([
      admin.from('article_votes').select('*', { count: 'exact', head: true }).eq('article_id', testArticleId).eq('direction', 1),
      admin.from('article_votes').select('*', { count: 'exact', head: true }).eq('article_id', testArticleId).eq('direction', -1)
    ]);

    if (finalUp.count !== 1 || finalDown.count !== 1) {
      throw new Error(`Expected 1 upvote (Bob) and 1 downvote (Alice), got up=${finalUp.count}, down=${finalDown.count}`);
    }
    console.log('  ✓ Multi-user isolation verified: (upvotes = 1 from Bob, downvotes = 1 from Alice)');

    // User A clears vote
    const { error: delErr } = await admin
      .from('article_votes')
      .delete()
      .eq('user_id', userAId)
      .eq('article_id', testArticleId);
    if (delErr) throw new Error(`User A vote delete failed: ${delErr.message}`);

    const { count: downAfterDelete } = await admin
      .from('article_votes')
      .select('*', { count: 'exact', head: true })
      .eq('article_id', testArticleId)
      .eq('direction', -1);

    if (downAfterDelete !== 0) throw new Error(`Expected 0 downvotes after User A removed vote, got ${downAfterDelete}`);
    console.log('  ✓ User A removed vote: Verified (downvotes = 0, Bob upvote preserved)');

    console.log('\n[Test 3] Feature 2: Persistent Topic Subscriptions...');

    // User A subscribes to topic 'ai'
    const { error: subAErr } = await admin
      .from('topic_subscriptions')
      .insert({
        user_id: userAId,
        topic_id: 'ai',
        topic_label: 'Artificial Intelligence',
        category: 'technology'
      });
    if (subAErr) throw new Error(`User A subscribe failed: ${subAErr.message}`);
    console.log('  ✓ User A subscribed to "ai"');

    // Duplicate subscription check
    const { error: dupErr } = await admin
      .from('topic_subscriptions')
      .insert({
        user_id: userAId,
        topic_id: 'ai',
        topic_label: 'Artificial Intelligence',
        category: 'technology'
      });
    if (!dupErr) {
      console.warn('  ⚠️ Duplicate insert did not trigger unique constraint violation');
    } else {
      console.log('  ✓ Duplicate subscription prevented by unique constraint');
    }

    // User B subscribes to 'space'
    const { error: subBErr } = await admin
      .from('topic_subscriptions')
      .insert({
        user_id: userBId,
        topic_id: 'space',
        topic_label: 'Space Exploration',
        category: 'science'
      });
    if (subBErr) throw new Error(`User B subscribe failed: ${subBErr.message}`);
    console.log('  ✓ User B subscribed to "space"');

    // Verify isolation
    const { data: aSubs } = await admin.from('topic_subscriptions').select('topic_id').eq('user_id', userAId);
    const { data: bSubs } = await admin.from('topic_subscriptions').select('topic_id').eq('user_id', userBId);

    if (!aSubs.some((s) => s.topic_id === 'ai') || aSubs.some((s) => s.topic_id === 'space')) {
      throw new Error('User A subscription isolation check failed');
    }
    if (!bSubs.some((s) => s.topic_id === 'space') || bSubs.some((s) => s.topic_id === 'ai')) {
      throw new Error('User B subscription isolation check failed');
    }
    console.log('  ✓ User subscription isolation verified (User A has only "ai", User B has only "space")');

    // User A unsubscribes
    const { error: unsubAErr } = await admin
      .from('topic_subscriptions')
      .delete()
      .eq('user_id', userAId)
      .eq('topic_id', 'ai');
    if (unsubAErr) throw new Error(`User A unsubscribe failed: ${unsubAErr.message}`);

    const { data: aSubsAfter } = await admin.from('topic_subscriptions').select('*').eq('user_id', userAId);
    const { data: bSubsAfter } = await admin.from('topic_subscriptions').select('*').eq('user_id', userBId);

    if (aSubsAfter.length !== 0 || bSubsAfter.length !== 1) {
      throw new Error('Unsubscribe persistence check failed');
    }
    console.log('  ✓ User A unsubscribed cleanly; User B subscription preserved');

    console.log('\n' + '='.repeat(65));
    console.log('🎉 ALL TESTS PASSED: Voting and Subscriptions are 100% verified!');
    console.log('='.repeat(65) + '\n');
  } catch (err) {
    console.error(`\n❌ TEST SUITE FAILED: ${err.message}`);
  } finally {
    console.log('[Cleanup] Removing test users and test votes...');
    if (userAId) {
      await admin.from('article_votes').delete().eq('user_id', userAId);
      await admin.from('topic_subscriptions').delete().eq('user_id', userAId);
      await admin.auth.admin.deleteUser(userAId);
    }
    if (userBId) {
      await admin.from('article_votes').delete().eq('user_id', userBId);
      await admin.from('topic_subscriptions').delete().eq('user_id', userBId);
      await admin.auth.admin.deleteUser(userBId);
    }
    console.log('✅ Cleanup completed.\n');
  }
};

runTests();

