import { createClient } from "@/lib/supabase/server";
import { HubScannerClient } from "@/components/hub/scanner-client";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Package Barcode Scanner | Hub Portal",
  description: "Fast package barcode scanning and 1-click status updates",
};

export default async function HubScannerPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('logistics_partner_id')
    .eq('id', user.id)
    .single();

  const hubId = profile?.logistics_partner_id || "00000000-0000-0000-0000-000000000000";

  // Fetch orders assigned to this hub
  const { data: orders } = await supabase
    .from("orders")
    .select(`
      *,
      customers (
        first_name,
        last_name,
        phone
      )
    `)
    .eq("assigned_hub_id", hubId)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Waybill & Package Scanner</h1>
        <p className="text-slate-500 mt-1">Scan package barcodes or search by ID for high-speed status updates.</p>
      </div>

      <HubScannerClient orders={orders || []} />
    </div>
  );
}
