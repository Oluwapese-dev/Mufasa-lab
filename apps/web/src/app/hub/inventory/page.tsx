import { createClient } from "@/lib/supabase/server";
import { InventoryClient } from "./inventory-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Inventory | Hub Dashboard | Mufasa Lab",
  description: "Manage and track inventory levels for the regional hub.",
};

export default async function HubInventoryPage() {
  const supabase = await createClient();

  // For demonstration, we assume we have a hub_id (valid UUID) like in hub/page.tsx
  const hubId = "00000000-0000-0000-0000-000000000101";

  // Fetch inventory stock for this hub
  const { data: stockItems, error } = await supabase
    .from("inventory_stock")
    .select(`
      id,
      quantity,
      reorder_point,
      products (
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
