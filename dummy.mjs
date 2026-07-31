import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function test() {
  const { data, error } = await supabase.rpc('get_tables_info');
  // Or just use the REST API natively. Since we can't do information_schema directly from client, we can query it via a raw fetch if the service role is used, but we only have anon key here probably.
  // Wait, I can just use the supabase cli to dump the schema locally!
}
test();
