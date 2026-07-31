import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function test() {
  // Try to insert a dummy order_item using an existing order_id
  const { data: order } = await supabase.from('orders').select('id').limit(1).single();
  
  if (!order) {
    console.log("No orders found to use as order_id");
    return;
  }

  const { data, error } = await supabase
    .from("order_items")
    .insert({
      order_id: order.id,
      product_name: "Test Product",
      quantity: 1,
      price: 5000
    });

  if (error) {
    console.error("INSERT ERROR:", error);
  } else {
    console.log("INSERT SUCCESS:", data);
  }
}

test();
