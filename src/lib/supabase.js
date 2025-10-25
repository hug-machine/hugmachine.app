import { createClient } from '@supabase/supabase-js';

// Supabase configuration using environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseConfig = {
  url: supabaseUrl,
  anonKey: supabaseAnonKey,
  isConfigured: !!(supabaseUrl && supabaseAnonKey)
};

// Create Supabase client
export const supabase = supabaseConfig.isConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      }
    })
  : null;

export const createSupabaseClient = () => {
  if (!supabaseConfig.isConfigured) {
    console.warn('Supabase not configured. Please check your environment variables.');
    return null;
  }
  return supabase;
};

export const checkSupabaseConfig = () => {
  return supabaseConfig.isConfigured;
};