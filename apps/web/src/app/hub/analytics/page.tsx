import { createClient } from "@/lib/supabase/server";
import { HubAnalyticsClient } from "@/components/hub/hub-analytics-client";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Hub Analytics & Operations | Hub Portal",
  description: "Performance metrics, delivery success rates, and driver performance leaderboard.",
};

export default async function HubAnalyticsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('logistics_partner_id')
    .eq('id', user.id)
    .single();

  const hubId = profile?.logistics_partner_id || "00000000-0000-0000-0000-000000000000";

  // Fetch all orders for this hub
  const { data: orders } = await supabase
    .from("orders")
    .select("status, total_amount, assigned_driver_id")
    .eq("assigned_hub_id", hubId);

  const allOrders = orders || [];
  const totalOrders = allOrders.length;
  const deliveredOrders = allOrders.filter(o => o.status === 'DELIVERED');
  const returnedOrders = allOrders.filter(o => o.status === 'RETURNED');
  const inTransitOrders = allOrders.filter(o => o.status === 'IN_TRANSIT' || o.status === 'ASSIGNED');

  const deliveredCODTotal = deliveredOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

  // Fetch staff drivers for leaderboard
  const { data: staffDrivers } = await supabase
    .from("staff_profiles")
    .select("id, full_name")
    .eq("logistics_partner_id", hubId);

  const driverMap = new Map<string, { id: string; name: string; deliveredCount: number; totalCOD: number }>();
  (staffDrivers || []).forEach(d => {
    driverMap.set(d.id, { id: d.id, name: d.full_name, deliveredCount: 0, totalCOD: 0 });
  });

  deliveredOrders.forEach(o => {
    if (o.assigned_driver_id && driverMap.has(o.assigned_driver_id)) {
      const driver = driverMap.get(o.assigned_driver_id)!;
      driver.deliveredCount += 1;
      driver.totalCOD += Number(o.total_amount) || 0;
    }
  });

  const driverLeaderboard = Array.from(driverMap.values())
    .sort((a, b) => b.deliveredCount - a.deliveredCount);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Hub Analytics & Operations</h1>
        <p className="text-slate-500 mt-1">Real-time performance metrics, delivery success rate %, and driver leaderboards.</p>
      </div>

      <HubAnalyticsClient 
        totalOrders={totalOrders}
        deliveredCount={deliveredOrders.length}
        returnedCount={returnedOrders.length}
        inTransitCount={inTransitOrders.length}
        deliveredCODTotal={deliveredCODTotal}
        driverLeaderboard={driverLeaderboard}
      />
    </div>
  );
}
