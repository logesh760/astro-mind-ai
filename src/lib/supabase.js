import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Create dummy client if not provided, just so app doesn't crash on boot
export const supabase = (supabaseUrl && supabaseAnonKey && supabaseUrl !== "YOUR_SUPABASE_URL_HERE")
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
