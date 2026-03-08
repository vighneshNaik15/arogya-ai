import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://ixhdphqxgjhwuxphqpyf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ivaMzQFZqAy2FY7o8xlLrQ_rDfoz04Q";

export const getSupabaseConfig = () => {
  return { url: SUPABASE_URL, key: SUPABASE_ANON_KEY };
};

export const getSupabase = () => {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
};
