import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://fokhaasnhgourfrqgxbh.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZva2hhYXNuaGdvdXJmcnFneGJoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NTM3MDEzNCwiZXhwIjoyMTAwOTQ2MTM0fQ.VhheKFCHRcWMPxYVfGrHPPWkOo0vz_opAsjxABeDX0Q';

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const { data, error } = await supabase.from('staff_profiles').select('id, full_name, email, role, logistics_partner_id');
  if (error) {
    console.error('Error fetching staff_profiles:', error);
  } else {
    console.log('Staff Profiles:');
    console.log(JSON.stringify(data, null, 2));
  }
}

run();
