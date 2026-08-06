import { createClient } from "@/lib/supabase/server";
import { NDRClient } from "@/components/hub/ndr-client";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Non-Delivery Reports (NDR) | Hub Portal",
  description: "Manage failed delivery attempts, customer rescheduling, and return to sender workflows",
};

export default async function HubNDRPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('logistics_partner_id')
    .eq('id', user.id)
    .single();

  const hubId = profile?.logistics_partner_id || "00000000-0000-0000-0000-000000000000";

  // Fetch orders assigned to this hub that have NDR codes or failed attempts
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
    .not("ndr_code", "is", null)
    .neq("status", "DELIVERED")
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          Non-Delivery Reports (NDR) Queue
        </h1>
        <p className="text-slate-500 mt-1">Track failed delivery attempts, manage customer rescheduling, or initiate Return to Sender (RTS).</p>
      </div>

      <NDRClient orders={orders || []} />
    </div>
  );
}
