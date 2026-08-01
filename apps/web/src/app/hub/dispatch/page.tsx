import { createClient } from "@/lib/supabase/server";
import { DispatchClient } from "./dispatch-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dispatch | Hub Dashboard | Mufasa Lab",
  description: "Assign and dispatch orders to local delivery drivers.",
};

export default async function DispatchPage() {
  const supabase = await createClient();

  // For demonstration, fetch the first available logistics partner hub
  const { data: partner } = await supabase.from('logistics_partners').select('id').limit(1).single();
  const hubId = partner?.id || "00000000-0000-0000-0000-000000000000";

  // Fetch orders assigned to this hub that are ready to be dispatched
  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select(`
      id, 
      total_amount, 
      status, 
      shipping_address, 
      customers(first_name, last_name, phone),
      order_items(product_name, quantity)
    `)
    .eq("assigned_hub_id", hubId)
    .in("status", ["ASSIGNED", "CONFIRMED", "PACKED"])
    .order("created_at", { ascending: false });

  if (ordersError) {
    console.error("Error fetching pending orders for dispatch:", ordersError);
  }

  // Fetch available delivery drivers
  const { data: drivers, error: driversError } = await supabase
    .from("staff_profiles")
    .select("id, full_name")
    .eq("role", "DELIVERY_DRIVER")
    .order("full_name", { ascending: true });

  if (driversError) {
    console.error("Error fetching drivers:", driversError);
  }

  return (
    <DispatchClient 
      orders={(orders as any) || []} 
      drivers={(drivers as any) || []} 
    />
  );
}
