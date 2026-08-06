import { createClient } from "@/lib/supabase/server";
import { HubFinancesClient } from "@/components/hub/finances-client";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "COD Finances & Remittance | Hub Portal",
  description: "Manage Cash on Delivery collections and remittances to HQ",
};

export default async function HubFinancesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('logistics_partner_id')
    .eq('id', user.id)
    .single();

  const hubId = profile?.logistics_partner_id || "00000000-0000-0000-0000-000000000000";

  // 1. Fetch all DELIVERED orders for this hub with total_amount
  const { data: deliveredOrders } = await supabase
    .from("orders")
    .select("total_amount, cod_collected")
    .eq("assigned_hub_id", hubId)
    .eq("status", "DELIVERED");

  const totalCODCollected = (deliveredOrders || []).reduce(
    (sum, order) => sum + (Number(order.total_amount) || 0), 
    0
  );

  // 2. Fetch remittances for this hub
  const { data: remittances } = await supabase
    .from("hub_remittances")
    .select("*")
    .eq("hub_id", hubId)
    .order("created_at", { ascending: false });

  const totalRemitted = (remittances || [])
    .filter(r => r.status === 'APPROVED' || r.status === 'PENDING')
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  const unremittedBalance = Math.max(0, totalCODCollected - totalRemitted);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">COD Finances & Remittances</h1>
        <p className="text-slate-500 mt-1">Track Cash on Delivery collections and log bank transfers to headquarters.</p>
      </div>

      <HubFinancesClient 
        totalCODCollected={totalCODCollected}
        totalRemitted={totalRemitted}
        unremittedBalance={unremittedBalance}
        remittances={remittances || []}
      />
    </div>
  );
}
