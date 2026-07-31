import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function test() {
  const { data: order } = await supabase.from('orders').select('id').limit(1).single();
  
  const { data, error } = await supabase
    .from("order_items")
    .insert({
      order_id: order.id,
      product_name: "Test Product",
      quantity: 1,
      price: 5000,
      unit_price: 5000,
      total_price: 5000
    });

  if (error) {
    console.error("INSERT ERROR:", error);
  } else {
    console.log("INSERT SUCCESS!");
  }
}
test();
