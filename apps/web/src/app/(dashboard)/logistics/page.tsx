import { supabase } from "@/lib/supabase";
import { LogisticsTableClient } from '@/components/logistics/logistics-table-client';

export default async function LogisticsPage() {
  const { data: partners, error } = await supabase
    .from("logistics_partners")
    .select("*")
    .order('company_name');

  if (error) {
    console.error("Error fetching logistics partners:", error);
  }

  return <LogisticsTableClient initialPartners={partners || []} />;
}
