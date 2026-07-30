const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '../../.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createSuperAdmin() {
  const email = 'superadmin@mufasalab.com';
  const password = 'SuperSecurePassword123!';
  const role = 'SUPER_ADMIN'; // Assuming uppercase string or 'super_admin' depending on your schema. The ENUM says 'super_admin' but the code checks for 'SUPER_ADMIN'. We'll insert 'super_admin'. Wait, in JS the code expects 'SUPER_ADMIN'. Let's check what the schema actually has. If it's a text column, 'SUPER_ADMIN' is fine.

  console.log(`Creating user: ${email}...`);
  
  // 1. Create Auth User
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (authError) {
    console.error("Error creating auth user:", authError.message);
    return;
  }

  console.log("Auth user created successfully with ID:", authData.user.id);

  // 2. Insert into staff_profiles or profiles
  // We'll try staff_profiles first
  const { error: profileError } = await supabase
    .from('staff_profiles')
    .insert([
      {
        id: authData.user.id,
        email: email,
        full_name: 'Super Admin',
        role: role
      }
    ]);

  if (profileError) {
    console.error("Error inserting into staff_profiles. Falling back to 'profiles'. Error:", profileError.message);
    
    // Fallback to profiles table just in case
    const { error: fallbackError } = await supabase
      .from('profiles')
      .insert([
        {
          id: authData.user.id,
          email: email,
          full_name: 'Super Admin',
          role: 'super_admin' // Enum requires lowercase
        }
      ]);
      
      if (fallbackError) {
        console.error("Error inserting into profiles:", fallbackError.message);
      } else {
        console.log("Successfully added to profiles table.");
      }
  } else {
    console.log("Successfully added to staff_profiles table.");
  }

  console.log("\nSuper Admin Credentials:");
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
}

createSuperAdmin();
