import { createClient } from "@/lib/supabase/server";
import { HubOrdersClient } from "@/components/hub/hub-orders-client";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Hub Orders | Mufasa Lab",
  description: "Manage orders assigned to this regional hub",
};

export default async function HubOrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // To implement this securely, we will normally fetch the hub_id from profiles:
  // const { data: profile } = await supabase.from('profiles').select('hub_id').eq('id', user.id).single();
  // const hubId = profile?.hub_id;
  // For demonstration, we assume we have a hub_id (valid UUID):
  const hubId = "00000000-0000-0000-0000-000000000101";

  // Fetch orders assigned to this hub
  // We need to fetch customer info and items too, so it matches the UI
  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      *,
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
    .eq("assigned_hub_id", hubId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching hub orders:", error);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Assigned Orders</h1>
        <p className="text-slate-500 mt-1">Review and dispatch orders in your region</p>
      </div>
      
      <HubOrdersClient initialOrders={orders || []} />
    </div>
  );
}
