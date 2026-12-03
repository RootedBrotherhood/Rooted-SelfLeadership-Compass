import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// 1. Read .env file if available
let supabaseUrl = 'https://axkpfryqauxuxxtdzrxa.supabase.co';
let supabaseAnonKey = 'sb_publishable_S0XvNKP7iQu70ec5wNev_Q_cEv9eqeg';

try {
  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    for (const line of envContent.split('\n')) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let val = match[2] || '';
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
        if (key === 'VITE_SUPABASE_URL' && val) supabaseUrl = val.trim();
        if (key === 'VITE_SUPABASE_ANON_KEY' && val) supabaseAnonKey = val.trim();
      }
    }
  }
} catch (e) {
  console.log('Using default env fallback');
}

console.log('====================================================');
console.log('ROOTED — Supabase Auth & RLS Verification Protocol');
console.log('Target URL:', supabaseUrl);
console.log('Anon Key Present:', Boolean(supabaseAnonKey));
console.log('====================================================\n');

const client = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

const TEST_EMAIL = 'rooted.pilot.tester@gmail.com';
const TEST_PASSWORD = 'PilotPassword2026!Rooted';

async function run() {
  const report = {
    connection: false,
    signUp: false,
    signIn: false,
    rlsWrite: false,
    rlsRead: false,
    signOut: false,
    notes: [],
  };

  // Step 1: Connectivity check to table
  console.log('1. Checking connection to "rooted_sync" table...');
  const { data: connData, error: connErr } = await client
    .from('rooted_sync')
    .select('id, updated_at')
    .limit(1);

  if (connErr) {
    console.log('   ⚠️ Connection warning/error:', connErr.message, `(Code: ${connErr.code})`);
    report.notes.push(`Connection check: ${connErr.message} (Code: ${connErr.code})`);
    if (connErr.code === '42501') {
      console.log('   ℹ️ Code 42501 means RLS is enabled and active (anon read without user denied). This is expected!');
      report.connection = true;
    }
  } else {
    console.log('   ✅ Table "rooted_sync" reachable. Rows inspected:', connData?.length ?? 0);
    report.connection = true;
  }

  // Step 2: Try signing in first (in case user already exists)
  console.log('\n2. Testing signInWithPassword for', TEST_EMAIL, '...');
  let authResult = await client.auth.signInWithPassword({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
  });

  let user = authResult.data?.user;
  let session = authResult.data?.session;

  if (authResult.error) {
    console.log('   User not yet registered or credentials changed (' + authResult.error.message + '). Attempting signUp...');
    const signUpResult = await client.auth.signUp({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    });

    if (signUpResult.error) {
      console.error('   ❌ Sign Up Error:', signUpResult.error.message);
      report.notes.push(`SignUp failed: ${signUpResult.error.message}`);
    } else {
      user = signUpResult.data?.user;
      session = signUpResult.data?.session;
      report.signUp = true;
      console.log('   ✅ Test user created successfully! ID:', user?.id);

      if (!session) {
        console.log('   ℹ️ Supabase project has email confirmation enabled. Sign-in requires confirmation or disabled email confirm in Supabase dashboard.');
        report.notes.push('Email confirmation is required by Supabase Auth project settings.');
      }
    }
  } else {
    report.signIn = true;
    console.log('   ✅ Existing test user signed in successfully! User ID:', user?.id);
  }

  // Step 3: If authenticated session exists, test RLS Upsert and Read
  if (session && user) {
    console.log('\n3. Testing RLS Upsert into "rooted_sync" for user', user.id, '...');
    const syncId = `user_${user.id}`;
    const testPayload = {
      id: syncId,
      state_data: {
        testRun: true,
        testedAt: new Date().toISOString(),
        testIdentity: 'Rooted Brotherhood Pilot Tester',
        verifiedFeatures: ['10-Day Reset', 'Guidelines Modal', 'Collapsible Rules', 'RLS Sync'],
      },
      updated_at: new Date().toISOString(),
    };

    const { error: upsertErr } = await client
      .from('rooted_sync')
      .upsert(testPayload, { onConflict: 'id' });

    if (upsertErr) {
      console.error('   ❌ RLS Upsert failed:', upsertErr.message, `(Code: ${upsertErr.code})`);
      report.notes.push(`RLS Upsert failed: ${upsertErr.message} (${upsertErr.code})`);
    } else {
      report.rlsWrite = true;
      console.log('   ✅ Upsert into "rooted_sync" succeeded (RLS write passed)!');
    }

    console.log('\n4. Testing RLS Read from "rooted_sync"...');
    const { data: readData, error: readErr } = await client
      .from('rooted_sync')
      .select('id, state_data, updated_at')
      .eq('id', syncId)
      .maybeSingle();

    if (readErr) {
      console.error('   ❌ RLS Read failed:', readErr.message);
      report.notes.push(`RLS Read failed: ${readErr.message}`);
    } else if (readData && readData.id === syncId) {
      report.rlsRead = true;
      console.log('   ✅ RLS Read succeeded! Recovered test payload verified.');
    } else {
      console.log('   ⚠️ Data row was not returned as expected.');
    }

    console.log('\n5. Testing Sign Out...');
    const { error: signOutErr } = await client.auth.signOut();
    if (!signOutErr) {
      report.signOut = true;
      console.log('   ✅ Sign out clean.');
    }
  }

  console.log('\n====================================================');
  console.log('TEST SUMMARY:');
  console.log('Table Connectivity:', report.connection ? 'PASS' : 'FAIL');
  console.log('Auth (Sign Up / Sign In):', (report.signUp || report.signIn) ? 'PASS' : 'FAIL');
  console.log('Authenticated RLS Write:', report.rlsWrite ? 'PASS' : 'SKIPPED/FAIL');
  console.log('Authenticated RLS Read:', report.rlsRead ? 'PASS' : 'SKIPPED/FAIL');
  console.log('Sign Out:', report.signOut ? 'PASS' : 'SKIPPED/FAIL');
  if (report.notes.length > 0) {
    console.log('Notes/Warnings:', report.notes);
  }
  console.log('====================================================\n');
}

run().catch((e) => console.error('Fatal test error:', e));
