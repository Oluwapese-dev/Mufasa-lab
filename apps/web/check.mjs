import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://fokhaasnhgourfrqgxbh.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZva2hhYXNuaGdvdXJmcnFneGJoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NTM3MDEzNCwiZXhwIjoyMTAwOTQ2MTM0fQ.VhheKFCHRcWMPxYVfGrHPPWkOo0vz_opAsjxABeDX0Q';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function run() {
  const { data: cols, error: err } = await supabase.rpc('get_profiles_columns');
  if (err) {
      const { data: p } = await supabase.from('profiles').select('*').limit(1);
      console.log('Profile columns:', p && p.length > 0 ? Object.keys(p[0]) : 'empty');
  } else {
      console.log('Columns:', cols);
  }
}
run();
