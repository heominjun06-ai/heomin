const SUPABASE_URL = 'https://sazwkyimxhtfwodbinny.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Nhua058NiVZX48-4Tt4TSQ_XyJfn2Gd';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const hasValidCredentials =
  Boolean(SUPABASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  SUPABASE_URL.startsWith('https://');

export const supabase: SupabaseClient | null = hasValidCredentials
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export const SUPABASE_CONFIG = {
  url: SUPABASE_URL,
  configured: hasValidCredentials,
};
