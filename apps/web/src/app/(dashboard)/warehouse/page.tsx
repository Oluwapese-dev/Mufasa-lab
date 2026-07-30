import { supabase } from "@/lib/supabase";
import { WarehouseClient } from "@/components/warehouse/warehouse-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Warehouse & Stock | Mufasa Lab",
  description: "Manage local warehouse inventory and regional bulk stock transfers",
};

export default async function WarehousePage() {
  // Fetch Products
  const { data: products, error: pError } = await supabase
    .from("products")
    .select("*")
    .order("name", { ascending: true });

  if (pError) console.error("Error fetching products:", pError);

  // Fetch Inventory Movements
  const { data: movements, error: mError } = await supabase
    .from("inventory_movements")
    .select("*, products(name)")
    .order("created_at", { ascending: false })
    .limit(20);

  if (mError) console.error("Error fetching movements:", mError);

  // Fetch Logistics Partners
  const { data: partners, error: lError } = await supabase
    .from("logistics_partners")
    .select("*")
    .eq("status", "ACTIVE")
    .order("company_name", { ascending: true });

  if (lError) console.error("Error fetching partners:", lError);

  // Fallback demo data if DB lists are empty
  const initialProducts = (products && products.length > 0) ? products : [
    { id: 'PROD-101', name: 'Mufasa Pro Smartwatch', sku: 'MUF-SW-001', base_price: 45000, stock_quantity: 120 },
    { id: 'PROD-102', name: 'Premium Leather Wallet Set', sku: 'MUF-LW-002', base_price: 22500, stock_quantity: 12 },
    { id: 'PROD-103', name: 'Wireless Noise Canceling Earbuds', sku: 'MUF-EB-003', base_price: 35000, stock_quantity: 85 },
    { id: 'PROD-104', name: 'Ergonomic Executive Desk Organizer', sku: 'MUF-EO-004', base_price: 18000, stock_quantity: 8 }
  ];

  const initialMovements = (movements && movements.length > 0) ? movements : [
    { id: 'MOV-1', type: 'INBOUND', quantity: 150, location: 'Main Warehouse (Local)', reference: 'Supplier Shipment #401', created_at: new Date().toISOString(), products: { name: 'Mufasa Pro Smartwatch' } },
    { id: 'MOV-2', type: 'TRANSFER', quantity: 30, location: 'Speedy Express (Abuja)', reference: 'WAYBILL-ABJ-891', created_at: new Date(Date.now() - 86400000).toISOString(), products: { name: 'Wireless Noise Canceling Earbuds' } }
  ];

  const logisticsPartners = (partners && partners.length > 0) ? partners : [
    { id: 'LP-1', company_name: 'Speedy Express Logistics', region: 'Abuja & North' },
    { id: 'LP-2', company_name: 'Delta Swift Couriers', region: 'Port Harcourt & South' },
    { id: 'LP-3', company_name: 'Kano Cargo Hub', region: 'Kano & North West' }
  ];

  return (
    <WarehouseClient 
      initialProducts={initialProducts}
      initialMovements={initialMovements}
      logisticsPartners={logisticsPartners}
    />
  );
}
