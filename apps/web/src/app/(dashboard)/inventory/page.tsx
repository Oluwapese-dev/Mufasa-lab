import { createClient } from "@/lib/supabase/server";
import { InventoryTableClient } from '@/components/inventory/inventory-table-client';

export const dynamic = "force-dynamic";

export const metadata = {
  title: 'Inventory | Mufasa CRM'
};

export default async function InventoryPage() {
  const supabase = await createClient();

  const [productsRes, partnerInvRes, movementsRes] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, sku, stock_quantity, sale_price, category")
      .is("deleted_at", null)
      .order('name'),
    supabase
      .from("partner_inventory")
      .select("id, product_id, stock_quantity, logistics_partner_id, logistics_partners(company_name)"),
    supabase
      .from("inventory_movements")
      .select("*")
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
