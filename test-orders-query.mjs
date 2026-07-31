import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function test() {
  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      total_amount,
      created_at,
      shipping_address,
      customers (
        first_name,
        last_name,
        email,
        phone
      ),
      order_items (
        product_name,
        quantity,
        price
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("SUPABASE ERROR:", error);
  } else {
    console.log("SUPABASE DATA LENGTH:", orders?.length);
    console.log("First Order:", JSON.stringify(orders?.[0], null, 2));
  }
}

test();
