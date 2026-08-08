import { createClient } from "@/lib/supabase/server";
import { InventoryClient } from "./inventory-client";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Inventory | Hub Dashboard | Mufasa Lab",
  description: "Manage and track goods allocated to partner hubs.",
};

export default async function HubInventoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("staff_profiles")
    .select("role, logistics_partner_id")
    .eq("id", user.id)
    .single();

  const isManagement = [
    "SUPER_ADMIN",
    "ADMIN",
    "OPERATIONS_MANAGER",
    "OPERATIONAL_MANAGER",
    "WAREHOUSE_MANAGER",
  ].includes(profile?.role?.toUpperCase() || "");

  // Query actual goods allocated to partner hubs
  let query = supabase
    .from("partner_inventory")
    .select(`
      id,
      product_id,
      logistics_partner_id,
      stock_quantity,
      products (
        id,
        sku,
        name,
        category,
        image_url,
        sale_price,
        stock_quantity
      ),
      logistics_partners (
        id,
        company_name,
        region
      )
    `)
    .order("stock_quantity", { ascending: false });

  // If user is assigned to a specific hub and is not executive management, filter to their hub
  if (!isManagement && profile?.logistics_partner_id) {
    query = query.eq("logistics_partner_id", profile.logistics_partner_id);
  }

  const { data: stockItems, error } = await query;

  if (error) {
    console.error("Error fetching partner inventory:", error);
  }

  // Also fetch all active products for the restock/transfer modal dropdown
  const { data: allProducts } = await supabase
    .from("products")
    .select("id, name, sku, category, stock_quantity")
    .eq("is_active", true)
    .order("name");

  return (
    <InventoryClient
      items={(stockItems as any) || []}
      allProducts={(allProducts as any) || []}
      isManagement={isManagement}
    />
  );
}
