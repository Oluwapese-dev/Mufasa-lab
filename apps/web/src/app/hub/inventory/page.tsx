import { createClient } from "@/lib/supabase/server";
import { InventoryClient } from "./inventory-client";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Inventory | Hub Dashboard | Mufasa Lab",
  description: "Manage and track inventory levels for the regional hub.",
};

export default async function HubInventoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('logistics_partner_id')
    .eq('id', user.id)
    .single();
    
  const hubId = profile?.logistics_partner_id || "00000000-0000-0000-0000-000000000000";

  // Fetch inventory stock for this hub
  const { data: stockItems, error } = await supabase
    .from("inventory_stock")
    .select(`
      id,
      product_id,
      quantity,
      reorder_point,
      products (
        id,
        sku,
        name,
        category
      )
    `)
    .eq("location_id", hubId)
    .order("quantity", { ascending: true }); // Show lowest stock first

  if (error) {
    console.error("Error fetching hub inventory:", error);
  }

  return (
    <InventoryClient items={(stockItems as any) || []} />
  );
}
