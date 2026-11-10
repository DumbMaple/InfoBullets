import 'dotenv/config';
import { getSupabaseAdmin, getSupabaseAnon, isSupabaseConfigured } from '../config/supabase.js';

console.log('='.repeat(60));
console.log('🔍 InfoBullets Supabase Connectivity & Schema Verification');
console.log('='.repeat(60));

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log(`\n📋 Environment Variables Check:`);
console.log(`- SUPABASE_URL: ${url ? `✅ Set (${url})` : '❌ Missing'}`);
console.log(`- SUPABASE_ANON_KEY: ${anonKey ? '✅ Configured (Hidden)' : '❌ Missing'}`);
console.log(`- SUPABASE_SERVICE_ROLE_KEY: ${serviceRoleKey ? '✅ Configured (Hidden)' : '⚠️ Not Set (Admin client will use anon key)'}`);

if (!isSupabaseConfigured()) {
  console.log('\n❌ Supabase is NOT configured. Please add SUPABASE_URL and SUPABASE_ANON_KEY (and optionally SUPABASE_SERVICE_ROLE_KEY) to server/.env.');
  process.exit(1);
}

const client = getSupabaseAdmin() || getSupabaseAnon();

const tablesToTest = [
  { name: 'profiles', cols: 'id, email, preferences' },
  { name: 'bookmarks', cols: 'id, user_id, article_id, title' },
  { name: 'article_votes', cols: 'id, user_id, article_id, direction' },
  { name: 'topic_subscriptions', cols: 'id, user_id, topic_id, topic_label' },
  { name: 'notifications', cols: 'id, user_id, topic_id, title' }
];

console.log('\n📡 Testing Database Tables & Columns:');
let allPassed = true;

for (const { name, cols } of tablesToTest) {
  try {
    const { data, error } = await client.from(name).select(cols).limit(1);
    if (error) {
      console.log(`- Table [${name}]: ❌ Error (${error.message} - Code: ${error.code})`);
      allPassed = false;
    } else {
      console.log(`- Table [${name}]: ✅ Reachable & Columns Verified (${cols})`);
    }
  } catch (err) {
    console.log(`- Table [${name}]: ❌ Exception (${err.message})`);
    allPassed = false;
  }
}

console.log('\n' + '='.repeat(60));
if (allPassed) {
  console.log('🎉 SUCCESS: Supabase connection and all schema tables are fully verified!');
} else {
  console.log('⚠️  SOME CHECKS FAILED: Please make sure the SQL schema has been executed in the Supabase Dashboard.');
}
console.log('='.repeat(60) + '\n');
