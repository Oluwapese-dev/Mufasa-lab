import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkSchema() {
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('*')
    .limit(1);
    
  console.log("Orders row:", orderError ? orderError.message : order);

  const { data: orderItems, error: itemsError } = await supabase
    .from('order_items')
    .select('*')
    .limit(1);

  console.log("Order items row:", itemsError ? itemsError.message : orderItems);
}

checkSchema();
