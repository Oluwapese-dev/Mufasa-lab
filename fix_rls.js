const { Client } = require('pg');
const fs = require('fs');
const env = fs.readFileSync('.env', 'utf8').split('\n').reduce((acc, line) => {
  const [k, ...vParts] = line.split('=');
  const v = vParts.join('=');
  if (k && v) acc[k.trim()] = v.trim();
  return acc;
}, {});
const dbUrl = env.DATABASE_URL;
if (dbUrl) {
  const client = new Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
  client.connect().then(() => {
    return client.query(`
      ALTER TABLE public.call_reps ENABLE ROW LEVEL SECURITY;
      DROP POLICY IF EXISTS "Allow all reads" ON public.call_reps;
      CREATE POLICY "Allow all reads" ON public.call_reps FOR SELECT USING (true);
    `);
  }).then(() => {
    console.log('RLS policy applied successfully.');
    client.end();
  }).catch(e => {
    console.error('Error applying RLS:', e);
    client.end();
  });
} else {
  console.log('No DATABASE_URL found.');
}
