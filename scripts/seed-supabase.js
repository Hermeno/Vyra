#!/usr/bin/env node
/*
  Seed script for Supabase `users` table.

  Usage:
    # optional: create a .env with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
    node scripts/seed-supabase.js [count]

  Notes:
  - Prefer setting SUPABASE_SERVICE_ROLE_KEY (service role key) in env for server-side inserts.
  - If you only have an anon key, it may be blocked by RLS policies.
*/

try { require('dotenv').config(); } catch (e) { /* ignore if dotenv not installed */ }

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing Supabase env vars. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (recommended) or EXPO_PUBLIC_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const arg = process.argv[2];
const count = Math.max(1, Math.min(10, parseInt(arg || '10', 10)));

const sampleNames = [
  'Ana Silva', 'Bruno Costa', 'Carla Souza', 'Daniel Lima', 'Eduarda Rocha',
  'Felipe Martins', 'Gabriela Alves', 'Hugo Pereira', 'Isabela Nunes', 'João Oliveira'
];

const users = [];
for (let i = 0; i < count; i++) {
  const name = sampleNames[i % sampleNames.length];
  const email = `${name.toLowerCase().replace(/\s+/g, '.').normalize('NFKD').replace(/[^a-z0-9.]/g, '')}.${i}@example.com`;
  users.push({
    id: `${Date.now()}-${i}`,
    email,
    name,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0D9488&color=fff`,
    created_at: new Date().toISOString(),
  });
}

(async () => {
  try {
    console.log(`Inserting ${users.length} users into Supabase table 'users'...`);
    const { data, error } = await supabase.from('users').insert(users).select();
    if (error) {
      console.error('Supabase insert error:', error);
      process.exit(1);
    }
    console.log('Inserted users:');
    console.table(data || users);
    process.exit(0);
  } catch (err) {
    console.error('Unexpected error while seeding:', err);
    process.exit(1);
  }
})();
