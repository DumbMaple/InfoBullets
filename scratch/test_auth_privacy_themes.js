/**
 * InfoBullets Milestone 4 Comprehensive Test Suite (Native fetch)
 */

const BASE_URL = 'http://127.0.0.1:5000/api';

let testResults = [];

function assert(condition, message) {
  if (condition) {
    console.log(`  [PASS] ${message}`);
    testResults.push({ name: message, status: 'PASS' });
  } else {
    console.error(`  [FAIL] ${message}`);
    testResults.push({ name: message, status: 'FAIL' });
    throw new Error(message);
  }
}

async function apiRequest(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  return { status: res.status, ok: res.ok, data };
}

async function runTests() {
  console.log('====================================================');
  console.log('INFOBULLETS MILESTONE 4: AUTH, PRIVACY & THEME TESTS');
  console.log('====================================================\n');

  const timestamp = Date.now();
  const userAEmail = `test_user_a_${timestamp}@example.com`;
  const userBEmail = `test_user_b_${timestamp}@example.com`;
  const passwordValid = 'SecureEditorialPass2026!';
  const passwordNew = 'NewSecureEditorial2027!';

  let tokenA = null;
  let tokenB = null;

  // 1. Guest Browsing Verification
  console.log('Test Section 1: Guest Browsing without Auth');
  try {
    const res = await apiRequest('/news?limit=5');
    assert(res.ok === true, 'Guest can retrieve news feed without token');
    assert(Array.isArray(res.data?.data?.articles), 'Guest receives articles array');
    assert(res.data.data.articles.length > 0, 'Guest receives live news articles');
  } catch (err) {
    assert(false, `Guest browsing failed: ${err.message}`);
  }

  // 2. Google OAuth Status
  console.log('\nTest Section 2: OAuth Configuration Status');
  try {
    const res = await apiRequest('/auth/oauth-status');
    assert(res.ok === true, 'OAuth status endpoint responds successfully');
    assert(typeof res.data?.googleConfigured === 'boolean', 'OAuth status reports boolean googleConfigured');
    assert(typeof res.data?.message === 'string', 'OAuth status returns descriptive message');
  } catch (err) {
    assert(false, `OAuth status failed: ${err.message}`);
  }

  // 3. Registration Validation
  console.log('\nTest Section 3: Registration Input Validation');
  try {
    // Short password
    const resShort = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: 'Short Pass User',
        email: `short_${timestamp}@example.com`,
        password: 'short',
        passwordConfirmation: 'short'
      }
    });
    assert(resShort.status === 400, 'Registration with password < 8 chars rejected with 400');

    // Mismatched passwords
    const resMismatch = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: 'Mismatch User',
        email: `mismatch_${timestamp}@example.com`,
        password: passwordValid,
        passwordConfirmation: 'DifferentPass123!'
      }
    });
    assert(resMismatch.status === 400, 'Registration with mismatched passwords rejected with 400');
  } catch (err) {
    assert(false, `Validation test error: ${err.message}`);
  }

  // 4. Valid Registration & Default Theme
  console.log('\nTest Section 4: Valid Registration for User A');
  try {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: 'User Alpha',
        email: userAEmail,
        password: passwordValid,
        passwordConfirmation: passwordValid
      }
    });

    assert(res.ok === true, 'User A registered successfully');
    assert(Boolean(res.data?.token), 'JWT token issued on registration');
    assert(res.data?.user?.preferences?.theme === 'obsidian', 'Default theme initialized to obsidian');
    tokenA = res.data.token;
  } catch (err) {
    assert(false, `User A registration failed: ${err.message}`);
  }

  // 5. Login Verification & Invalid Login
  console.log('\nTest Section 5: Authentication & Invalid Password Checks');
  try {
    // Wrong password check
    const resWrong = await apiRequest('/auth/login', {
      method: 'POST',
      body: {
        email: userAEmail,
        password: 'WrongPassword999!'
      }
    });
    assert(resWrong.status === 401, 'Login with invalid password rejected with 401');

    // Valid login
    const resLogin = await apiRequest('/auth/login', {
      method: 'POST',
      body: {
        email: userAEmail,
        password: passwordValid
      }
    });
    assert(resLogin.ok === true, 'Valid login succeeds');
    assert(Boolean(resLogin.data?.token), 'Valid login returns session token');
  } catch (err) {
    assert(false, `Login test error: ${err.message}`);
  }

  // 6. Theme Switching & Persistence across Obsidian, Ivory, Midnight
  console.log('\nTest Section 6: Functional Theme Switching');
  try {
    const authHeadersA = { Authorization: `Bearer ${tokenA}` };

    // Switch to Ivory
    const resIvory = await apiRequest('/auth/theme', {
      method: 'PUT',
      headers: authHeadersA,
      body: { theme: 'ivory' }
    });
    assert(resIvory.ok === true, 'Theme switched to ivory');
    assert(resIvory.data?.theme === 'ivory', 'Ivory theme returned in response');

    // Verify persistence via /auth/me
    const meIvory = await apiRequest('/auth/me', { headers: authHeadersA });
    assert(meIvory.data?.user?.preferences?.theme === 'ivory', 'Ivory theme persisted in user profile');

    // Switch to Midnight
    const resMidnight = await apiRequest('/auth/theme', {
      method: 'PUT',
      headers: authHeadersA,
      body: { theme: 'midnight' }
    });
    assert(resMidnight.ok === true, 'Theme switched to midnight');

    // Verify persistence via /auth/me
    const meMidnight = await apiRequest('/auth/me', { headers: authHeadersA });
    assert(meMidnight.data?.user?.preferences?.theme === 'midnight', 'Midnight theme persisted in user profile');

    // Switch back to Obsidian
    const resObsidian = await apiRequest('/auth/theme', {
      method: 'PUT',
      headers: authHeadersA,
      body: { theme: 'obsidian' }
    });
    assert(resObsidian.ok === true, 'Theme switched back to obsidian');

    // Invalid theme rejected
    const resInvalid = await apiRequest('/auth/theme', {
      method: 'PUT',
      headers: authHeadersA,
      body: { theme: 'nonexistent-neon' }
    });
    assert(resInvalid.status === 400, 'Invalid theme rejected with 400');
  } catch (err) {
    assert(false, `Theme switching failed: ${err.message}`);
  }

  // 7. Privacy & Data Isolation between User A and User B
  console.log('\nTest Section 7: User Privacy & Isolation (Bookmarks, Votes, Subscriptions)');
  try {
    // Register User B
    const resB = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: 'User Beta',
        email: userBEmail,
        password: passwordValid,
        passwordConfirmation: passwordValid
      }
    });
    tokenB = resB.data?.token;
    assert(Boolean(tokenB), 'User B registered with isolated session');

    const authHeadersA = { Authorization: `Bearer ${tokenA}` };
    const authHeadersB = { Authorization: `Bearer ${tokenB}` };

    // User A adds a bookmark
    const testArticleId = `test_art_${timestamp}`;
    const bmRes = await apiRequest('/bookmarks', {
      method: 'POST',
      headers: authHeadersA,
      body: {
        articleId: testArticleId,
        title: 'Exclusive Privacy Dispatch',
        headline: 'Exclusive Privacy Dispatch',
        publisher: 'Editorial Wire',
        sourceName: 'Editorial Wire',
        category: 'technology',
        url: 'https://example.com/exclusive-wire',
        articleUrl: 'https://example.com/exclusive-wire'
      }
    });
    assert(bmRes.ok === true, 'User A created private bookmark');

    // User A subscribes to a topic
    const subRes = await apiRequest('/topics/subscribe', {
      method: 'POST',
      headers: authHeadersA,
      body: {
        topicId: 'quantum-computing',
        topicLabel: 'Quantum Computing'
      }
    });
    assert(subRes.ok === true, 'User A subscribed to topic');

    // Verify User A sees 1 bookmark and 1 topic
    const userABookmarks = await apiRequest('/bookmarks', { headers: authHeadersA });
    const userASubs = await apiRequest('/topics/subscriptions', { headers: authHeadersA });
    assert(userABookmarks.data?.data?.length >= 1, 'User A retrieves their bookmark');
    assert(userASubs.data?.subscriptions?.length >= 1, 'User A retrieves their topic subscription');

    // STRICT ISOLATION CHECK: User B fetches bookmarks & subscriptions
    const userBBookmarks = await apiRequest('/bookmarks', { headers: authHeadersB });
    const userBSubs = await apiRequest('/topics/subscriptions', { headers: authHeadersB });
    assert(userBBookmarks.data?.data?.length === 0, 'User B sees 0 of User A bookmarks (complete privacy isolation)');
    assert(userBSubs.data?.subscriptions?.length === 0, 'User B sees 0 of User A subscriptions (complete privacy isolation)');

    // Verify User B cannot delete User A bookmark
    await apiRequest(`/bookmarks/${testArticleId}`, {
      method: 'DELETE',
      headers: authHeadersB
    });
    // User A bookmark must still exist
    const userABookmarksAfter = await apiRequest('/bookmarks', { headers: authHeadersA });
    assert(userABookmarksAfter.data?.data?.length >= 1, 'User A bookmark remains protected from unauthorized deletion');
  } catch (err) {
    assert(false, `Privacy & isolation test error: ${err.message}`);
  }

  // 8. Forgot Password & Change Password
  console.log('\nTest Section 8: Password Recovery & Change Password');
  try {
    // Forgot password endpoint
    const forgotRes = await apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: { email: userAEmail }
    });
    assert(forgotRes.ok === true, 'Forgot password dispatches recovery instructions');

    // Change password for User A
    const authHeadersA = { Authorization: `Bearer ${tokenA}` };
    
    // Wrong current password
    const resWrongCur = await apiRequest('/auth/change-password', {
      method: 'POST',
      headers: authHeadersA,
      body: {
        currentPassword: 'WrongPassword!',
        newPassword: passwordNew,
        passwordConfirmation: passwordNew
      }
    });
    assert(resWrongCur.status === 400 || resWrongCur.status === 401, 'Wrong current password rejected');

    // Valid change password
    const changeRes = await apiRequest('/auth/change-password', {
      method: 'POST',
      headers: authHeadersA,
      body: {
        currentPassword: passwordValid,
        newPassword: passwordNew,
        passwordConfirmation: passwordNew
      }
    });
    assert(changeRes.ok === true, 'Password successfully updated');

    // Verify login with new password
    const loginNewRes = await apiRequest('/auth/login', {
      method: 'POST',
      body: {
        email: userAEmail,
        password: passwordNew
      }
    });
    assert(loginNewRes.ok === true, 'Login with new password succeeds');
  } catch (err) {
    assert(false, `Password management test error: ${err.message}`);
  }

  // 9. Cascading Account Deletion
  console.log('\nTest Section 9: Cascading Account Deletion');
  try {
    const authHeadersB = { Authorization: `Bearer ${tokenB}` };
    
    // Deletion confirmation check
    const delNoConfirm = await apiRequest('/auth/account', {
      method: 'DELETE',
      headers: authHeadersB,
      body: { confirmText: 'WRONG' }
    });
    assert(delNoConfirm.status === 400, 'Deletion without confirmation rejected with 400');

    // Valid deletion
    const delRes = await apiRequest('/auth/account', {
      method: 'DELETE',
      headers: authHeadersB,
      body: { confirmText: 'DELETE' }
    });
    assert(delRes.ok === true, 'User B account deleted successfully');

    // Verify User B cannot log in anymore
    const loginDeleted = await apiRequest('/auth/login', {
      method: 'POST',
      body: {
        email: userBEmail,
        password: passwordValid
      }
    });
    assert(loginDeleted.status === 401 || loginDeleted.status === 400, 'Deleted user cannot log in');
  } catch (err) {
    assert(false, `Account deletion test error: ${err.message}`);
  }

  // Clean up User A as well
  try {
    const loginClean = await apiRequest('/auth/login', {
      method: 'POST',
      body: {
        email: userAEmail,
        password: passwordNew
      }
    });
    if (loginClean.data?.token) {
      await apiRequest('/auth/account', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${loginClean.data.token}` },
        body: { confirmText: 'DELETE' }
      });
      console.log('  [CLEANUP] User A test account deleted.');
    }
  } catch {}

  console.log('\n====================================================');
  console.log(`ALL ${testResults.length} CHECKS COMPLETED AND PASSED!`);
  console.log('====================================================');
}

runTests().catch((err) => {
  console.error('\nTest run aborted due to error:', err);
  process.exit(1);
});
