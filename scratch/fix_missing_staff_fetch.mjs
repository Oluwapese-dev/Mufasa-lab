const url = 'https://fokhaasnhgourfrqgxbh.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZva2hhYXNuaGdvdXJmcnFneGJoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NTM3MDEzNCwiZXhwIjoyMTAwOTQ2MTM0fQ.VhheKFCHRcWMPxYVfGrHPPWkOo0vz_opAsjxABeDX0Q';

const agentId = '691267d7-63f5-4581-9e6c-f97e2600e091';

async function run() {
  // First get the call_rep
  console.log("Fetching call_rep...");
  const repRes = await fetch(`${url}/rest/v1/call_reps?id=eq.${agentId}&select=*`, {
    headers: {
      'apikey': serviceKey,
      'Authorization': `Bearer ${serviceKey}`
    }
  });
  
  if (!repRes.ok) {
    console.error("Failed to fetch call_rep:", await repRes.text());
    return;
  }
  
  const reps = await repRes.json();
  if (reps.length === 0) {
    console.error("Call rep not found!");
    return;
  }
  
  const rep = reps[0];
  console.log("Found call rep:", rep.name);
  
  // Now insert into staff_profiles
  const staffProfile = {
    id: rep.id,
    full_name: rep.name,
    email: rep.email || `rep_${rep.id}@mufasa.lab`,
    role: 'CALL_CENTER_AGENT'
  };
  
  console.log("Inserting into staff_profiles...");
  const insertRes = await fetch(`${url}/rest/v1/staff_profiles`, {
    method: 'POST',
    headers: {
      'apikey': serviceKey,
      'Authorization': `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation, resolution=ignore-duplicates'
    },
    body: JSON.stringify(staffProfile)
  });
  
  if (!insertRes.ok) {
    console.error("Failed to insert staff_profile:", await insertRes.text());
    return;
  }
  
  console.log("Successfully inserted! Response:", await insertRes.json());
}

run();
