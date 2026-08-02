import { createClient } from "@/lib/supabase/server";
import { CallCenterClient } from '@/components/call-center/call-center-client';

export const metadata = {
  title: 'Call Center | Mufasa CRM'
};


export const dynamic = 'force-dynamic';

export default async function CallCenterPage() {
  const supabase = await createClient();

  const { data: pendingOrders, error } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      total_amount,
      shipping_address,
      customer_id,
      customers (
        first_name,
        last_name,
        phone,
        whatsapp,
        email
      ),
      order_items (
        product_name,
        quantity,
        price
      ),
      cancel_reason,
      scheduled_date,
      follow_up_comment
    `)
    .eq("status", "NEW")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching pending orders:", error);
  }

  const leads = pendingOrders || [];

  return (
    <CallCenterClient pendingOrders={leads} />
  );
}
