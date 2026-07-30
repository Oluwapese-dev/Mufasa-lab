import { supabase } from "@/lib/supabase";
import { OrderTableClient } from '@/components/orders/order-table-client';

export default async function OrdersPage() {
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
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching orders:", error);
  }

  return <OrderTableClient initialOrders={orders || []} />;
}
