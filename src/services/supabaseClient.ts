import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

const isValidUrl =
  supabaseUrl.startsWith('https://') || supabaseUrl.startsWith('http://');

const looksLikePlaceholder =
  !supabaseAnonKey ||
  supabaseUrl.includes('your-project-id') ||
  supabaseAnonKey.includes('your-supabase-anon') ||
  supabaseAnonKey.toUpperCase().includes('PASTE_');

export const isSupabaseConfigured = Boolean(
  isValidUrl && supabaseAnonKey && !looksLikePlaceholder
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
