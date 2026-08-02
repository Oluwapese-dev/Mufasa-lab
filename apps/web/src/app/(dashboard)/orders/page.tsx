import { createClient } from "@/lib/supabase/server";
import { OrderTableClient } from '@/components/orders/order-table-client';

export const metadata = {
  title: 'Orders | Mufasa CRM'
};


export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function OrdersPage() {
  const supabase = await createClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      total_amount,
      created_at,
      shipping_address,
      assigned_hub_id,
      logistics_partners (
        company_name,
        region
      ),
      customers (
        first_name,
        last_name,
        email,
        phone,
        state,
        address
      ),
      order_items (
        product_name,
        quantity,
        price
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching orders:", error);
  }

  return <OrderTableClient initialOrders={orders || []} />;
}
