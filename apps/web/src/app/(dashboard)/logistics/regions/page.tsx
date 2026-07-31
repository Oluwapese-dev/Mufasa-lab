import { createClient } from "@/lib/supabase/server";
import { RegionsClient } from "@/components/logistics/regions-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Regional Locations | Mufasa Lab",
  description: "Manage regional fulfillment hubs and logistics partner networks",
};

export default async function RegionsPage() {
  const supabase = await createClient();

  const { data: partners, error } = await supabase
    .from("logistics_partners")
    .select("*")
    .order("company_name", { ascending: true });

  if (error) {
    console.error("Error fetching logistics partners:", error);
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
      status: 'ACTIVE'
    },
    {
      id: 'LP-102',
      company_name: 'Delta Swift Couriers',
      region: 'Port Harcourt & Niger Delta Region',
      contact_name: 'Tamuno Briggs',
      contact_phone: '+234 812 888 2222',
      contact_email: 'ops.ph@deltaswift.com',
      status: 'ACTIVE'
    },
    {
      id: 'LP-103',
      company_name: 'Kano Cargo Hub',
      region: 'Kano & North West Region',
      contact_name: 'Sani Bello',
      contact_phone: '+234 805 777 3333',
      contact_email: 'kano.hub@cargologistics.com',
      status: 'ACTIVE'
    }
  ];

  return <RegionsClient partners={initialPartners} />;
}
