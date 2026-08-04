import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (typeof process !== 'undefined' && process.env && process.env.EXPO_PUBLIC_SUPABASE_URL) || 'https://fokhaasnhgourfrqgxbh.supabase.co';
const supabaseAnonKey = (typeof process !== 'undefined' && process.env && process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY) || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZva2hhYXNuaGdvdXJmcnFneGJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzNzAxMzQsImV4cCI6MjEwMDk0NjEzNH0.AweXlNsJHy_eE_g0hVfY2ni-osC02ic_EHSvqNx7F8U';

import AsyncStorage from '@react-native-async-storage/async-storage';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

