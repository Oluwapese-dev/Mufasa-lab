import { createClient } from "@/lib/supabase/server";
import { InventoryTableClient } from '@/components/inventory/inventory-table-client';

export const metadata = {
  title: 'Inventory | Mufasa CRM'
};


export default async function InventoryPage() {
  const supabase = await createClient();

  const { data: products, error: productError } = await supabase
    .from("products")
    .select("id, name, sku")
    .order('name');
    
  const { data: movements, error: moveError } = await supabase
    .from("inventory_movements")
    .select("*");

  if (productError || moveError) {
    console.error("Error fetching inventory data:", productError, moveError);
  }

  return <InventoryTableClient products={products || []} movements={movements || []} />;
}
