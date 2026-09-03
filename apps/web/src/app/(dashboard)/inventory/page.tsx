import { createClient } from "@/lib/supabase/server";
import { InventoryTableClient } from '@/components/inventory/inventory-table-client';
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: 'Inventory | Mufasa CRM'
};

export default async function InventoryPage() {
  const supabase = await createClient();

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  const [productsRes, partnerInvRes, movementsRes] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, sku, stock_quantity, sale_price, category")
      .is("deleted_at", null)
      .eq("country", currentCountry)
      .order('name'),
    supabase
      .from("partner_inventory")
      .select("id, product_id, stock_quantity, logistics_partner_id, logistics_partners(company_name)")
      .eq("country", currentCountry),
    supabase
      .from("inventory_movements")
      .select("*")
      .eq("country", currentCountry)
      .order("created_at", { ascending: false })
      .limit(50)
  ]);

  if (productsRes.error) {
    console.error("Error fetching inventory products:", productsRes.error);
  }

  return (
    <InventoryTableClient 
      products={productsRes.data || []} 
      partnerInventory={partnerInvRes.data || []}
      movements={movementsRes.data || []} 
    />
  );
}
