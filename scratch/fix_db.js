const { Client } = require('pg');

const connectionString = 'postgresql://postgres:Iammufasa100@db.fokhaasnhgourfrqgxbh.supabase.co:5432/postgres';

const client = new Client({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function fixDb() {
  try {
    await client.connect();
    console.log("Connected to database successfully!");

    const query = `
      INSERT INTO staff_profiles (id, full_name, email, role) 
      SELECT 
        id, 
        name, 
        COALESCE(email, 'rep_' || id || '@mufasa.lab'), 
        'CALL_CENTER_AGENT' 
      FROM call_reps 
      WHERE id = '691267d7-63f5-4581-9e6c-f97e2600e091' 
      ON CONFLICT (id) DO NOTHING;
    `;

    const res = await client.query(query);
    console.log(`Query executed. Rows affected: ${res.rowCount}`);

  } catch (err) {
    console.error("Database connection/query error:", err);
  } finally {
    await client.end();
  }
}

fixDb();
