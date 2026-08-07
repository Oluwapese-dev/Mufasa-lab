import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const missingId = '691267d7-63f5-4581-9e6c-f97e2600e091';
  
  // Get call rep details
  const { data: rep, error: repError } = await supabase
    .from('call_reps')
    .select('*')
    .eq('id', missingId)
    .single();
    
  if (repError || !rep) {
    console.error("Error fetching call_rep:", repError);
    return;
  }
  
  console.log("Found call_rep:", rep);
  
  // Insert into staff_profiles
  const { data: staff, error: staffError } = await supabase
    .from('staff_profiles')
    .insert({
      id: rep.id,
      full_name: rep.name,
      email: rep.email || `missing_${rep.id}@example.com`,
      role: 'CALL_CENTER_AGENT'
    })
    .select()
    .single();
    
  if (staffError) {
    console.error("Error inserting into staff_profiles:", staffError);
  } else {
    console.log("Successfully inserted into staff_profiles:", staff);
  }
}

run();
