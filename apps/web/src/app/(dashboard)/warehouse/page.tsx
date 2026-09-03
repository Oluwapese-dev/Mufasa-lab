import { createClient } from "@/lib/supabase/server";
import { WarehouseClient } from "@/components/warehouse/warehouse-client";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Warehouse & Stock | Mufasa Lab",
  description: "Manage local warehouse inventory and regional bulk stock transfers",
};

export default async function WarehousePage() {
  const supabase = await createClient();

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  // Fetch Products
  const { data: products, error: pError } = await supabase
    .from("products")
    .select("*")
    .eq("country", currentCountry)
    .order("name", { ascending: true });

  if (pError) console.error("Error fetching products:", pError);

  // Fetch Inventory Movements
  const { data: movements, error: mError } = await supabase
    .from("inventory_movements")
    .select("*, products(name)")
    .eq("country", currentCountry)
    .order("created_at", { ascending: false })
    .limit(20);

  if (mError) console.error("Error fetching movements:", mError);

  // Fetch Logistics Partners
  const { data: partners, error: lError } = await supabase
    .from("logistics_partners")
    .select("*")
    .eq("status", "ACTIVE")
    .eq("country", currentCountry)
    .order("company_name", { ascending: true });

  if (lError) console.error("Error fetching partners:", lError);

  return (
    <WarehouseClient 
      initialProducts={products || []}
      initialMovements={movements || []}
      logisticsPartners={partners || []}
    />
  );
}
