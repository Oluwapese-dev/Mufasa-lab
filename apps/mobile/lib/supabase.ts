import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

// Using the same placeholder environment variables configuration as the web app
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'placeholder';

// A basic Supabase client without persistent auth for the MVP
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
  },
});
