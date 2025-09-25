import { createClient } from '@supabase/supabase-js';

// For Vite, we need VITE_ prefix, but also check for NEXT_PUBLIC_ as fallback
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xepafdcofisplxnerorz.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhlcGFmZGNvZmlzcGx4bmVyb3J6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3ODk5MDYsImV4cCI6MjA3NDM2NTkwNn0.BurXsUP0I4fGqU9MJdNhXT1YCB9_liMVs0Bb51qtg8o';

// Check if Supabase is properly configured
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

// Create client with the provided credentials
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;