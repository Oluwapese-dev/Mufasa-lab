import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { RegionsClient } from "@/components/logistics/regions-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Logistics & Regions | Mufasa Lab",
  description: "Manage logistics partners and regional fulfillment networks",
};

export default async function LogisticsPage() {
  const supabase = await createClient();

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  const [partnersResponse, locationsResponse, movementsResponse, productsResponse] = await Promise.all([
    supabase.from("logistics_partners").select("*").eq('country', currentCountry).order("company_name", { ascending: true }),
    supabase.from("locations").select("*").eq('country', currentCountry).order("name", { ascending: true }),
    supabase.from("inventory_movements").select("*, products(name)").eq('country', currentCountry).order("created_at", { ascending: false }),
    supabase.from("products").select("id, name").eq('country', currentCountry)
  ]);

  const partners = partnersResponse.data || [];
  const locations = locationsResponse.data || [];
  const inventoryMovements = movementsResponse.data || [];
  const products = productsResponse.data || [];

  if (partnersResponse.error) {
    console.error("Error fetching logistics partners:", partnersResponse.error);
  }
  if (locationsResponse.error) {
    console.error("Error fetching locations:", locationsResponse.error);
  }

  // Realistic fallback regional partners if DB is empty
  const initialPartners = (partners && partners.length > 0) ? partners : [
    {
      id: 'LP-101',
      company_name: 'Speedy Express Logistics',
      region: 'Abuja & Federal Capital Territory',
      contact_name: 'Haruna Mohammed',
      contact_phone: '+234 803 999 1111',
      contact_email: 'dispatch.abj@speedyexpress.com',
      covered_locations: ['FCT - Abuja'],
      status: 'ACTIVE'
    },
    {
      id: 'LP-102',
      company_name: 'Delta Swift Couriers',
      region: 'Port Harcourt & Niger Delta Region',
      contact_name: 'Tamuno Briggs',
      contact_phone: '+234 812 888 2222',
      contact_email: 'ops.ph@deltaswift.com',
      covered_locations: ['Rivers', 'Delta', 'Bayelsa'],
      status: 'ACTIVE'
    },
    {
      id: 'LP-103',
      company_name: 'Kano Cargo Hub',
      region: 'Kano & North West Region',
      contact_name: 'Sani Bello',
      contact_phone: '+234 805 777 3333',
      contact_email: 'kano.hub@cargologistics.com',
      covered_locations: ['Kano', 'Kaduna', 'Katsina'],
      status: 'ACTIVE'
    }
  ];

  return (
    <RegionsClient 
      partners={initialPartners} 
      locations={locations} 
      inventoryMovements={inventoryMovements}
      products={products}
    />
  );
}
