import { supabase } from "@/lib/supabase";
import { CallCenterClient } from '@/components/call-center/call-center-client';

export const dynamic = 'force-dynamic';

export default async function CallCenterPage() {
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
        email
      )
    `)
    .eq("status", "NEW")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching pending orders:", error);
  }

  return (
    <CallCenterClient pendingOrders={pendingOrders || []} />
  );
}
