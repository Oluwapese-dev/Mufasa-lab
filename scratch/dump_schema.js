const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgres://postgres.fokhaasnhgourfrqgxbh:Iammufasa100@aws-0-eu-west-1.pooler.supabase.com:6543/postgres'
});

async function run() {
  await client.connect();
  
  const tables = await client.query(`
    SELECT table_name, column_name, data_type 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
    ORDER BY table_name, ordinal_position
  `);

  const schema = {};
  for (const row of tables.rows) {
    if (!schema[row.table_name]) schema[row.table_name] = [];
    schema[row.table_name].push(`${row.column_name} (${row.data_type})`);
  }

  console.log('DATABASE SCHEMA:');
  console.log(JSON.stringify(schema, null, 2));

  await client.end();
}
run();
