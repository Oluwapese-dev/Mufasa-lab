import { createClient } from "@/lib/supabase/server";
import { InventoryClient } from "./inventory-client";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Inventory | Hub Dashboard | Mufasa Lab",
  description: "Manage and track inventory levels for regional delivery hubs.",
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

  // 1. Fetch all active products
  const { data: allProducts } = await supabase
    .from("products")
    .select("id, sku, name, category, image_url, sale_price, stock_quantity")
    .eq("is_active", true)
    .order("name");

  // 2. Fetch all logistics partners
  const { data: allPartners } = await supabase
    .from("logistics_partners")
    .select("id, company_name, region, status")
    .order("company_name");

  // 3. Fetch partner inventory
  let invQuery = supabase.from("partner_inventory").select(`
      id,
      product_id,
      logistics_partner_id,
      stock_quantity
    `);

  if (!isManagement && profile?.logistics_partner_id) {
    invQuery = invQuery.eq("logistics_partner_id", profile.logistics_partner_id);
  }

  const { data: rawInv } = await invQuery;

  // Build lookup map: `${partner_id}_${product_id}` -> record
  const invMap = new Map();
  (rawInv || []).forEach((row: any) => {
    invMap.set(`${row.logistics_partner_id}_${row.product_id}`, row);
  });

  const productsList = allProducts || [];
  const partnersList = allPartners || [];

  const items: any[] = [];

  if (!isManagement && profile?.logistics_partner_id) {
    const userPartner = partnersList.find(
      (p) => p.id === profile.logistics_partner_id
    ) || {
      id: profile.logistics_partner_id,
      company_name: "My Hub",
      region: "Regional",
    };

    productsList.forEach((prod) => {
      const invRecord = invMap.get(`${userPartner.id}_${prod.id}`);
      items.push({
        id: invRecord?.id || `syn_${userPartner.id}_${prod.id}`,
        product_id: prod.id,
        logistics_partner_id: userPartner.id,
        stock_quantity: invRecord?.stock_quantity ?? 0,
        products: prod,
        logistics_partners: userPartner,
      });
    });
  } else {
    // Management view: include all partners and their catalog allocations
    partnersList.forEach((partner) => {
      productsList.forEach((prod) => {
        const invRecord = invMap.get(`${partner.id}_${prod.id}`);
        items.push({
          id: invRecord?.id || `syn_${partner.id}_${prod.id}`,
          product_id: prod.id,
          logistics_partner_id: partner.id,
          stock_quantity: invRecord?.stock_quantity ?? 0,
          products: prod,
          logistics_partners: partner,
        });
      });
    });
  }

  return (
    <InventoryClient
      items={items}
      allProducts={productsList}
      isManagement={isManagement}
    />
  );
}

