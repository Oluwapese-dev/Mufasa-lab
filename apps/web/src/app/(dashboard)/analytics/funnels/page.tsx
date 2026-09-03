import { createClient } from "@/lib/supabase/server";
import { FunnelAnalyticsClient } from "@/components/analytics/funnel-analytics-client";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ad ROAS & Funnel Performance Analytics | CRM",
  description: "Marketing campaign ROAS, cost per acquisition (CPA), and sales funnel conversion metrics.",
};

export default async function FunnelsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  // Fetch ad campaigns total spend
  const { data: campaigns } = await supabase
    .from("ad_campaigns")
    .select("ad_spend, leads_count")
    .eq('country', currentCountry);

  const totalAdSpend = (campaigns || []).reduce((sum, c) => sum + (Number(c.ad_spend) || 0), 150000); // ₦150k default sample ad spend

  // Fetch leads count
  const { count: leadsCount } = await supabase
    .from("leads")
    .select("*", { count: 'exact', head: true })
    .eq('country', currentCountry);

  // Fetch orders
  const { data: orders } = await supabase
    .from("orders")
    .select("status, total_amount")
    .eq('country', currentCountry);

  const allOrders = orders || [];
  const confirmedOrders = allOrders.filter(o => o.status === 'CONFIRMED' || o.status === 'ASSIGNED' || o.status === 'IN_TRANSIT' || o.status === 'DELIVERED');
  const deliveredOrders = allOrders.filter(o => o.status === 'DELIVERED');

  const totalCODRevenue = deliveredOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Ad ROAS & Conversion Funnel Analytics</h1>
        <p className="text-slate-500 mt-1">Track return on ad spend (ROAS), cost per lead (CPL), cost per acquisition (CPA), and full funnel conversion pipeline.</p>
      </div>

      <FunnelAnalyticsClient 
        totalAdSpend={totalAdSpend}
        totalLeads={leadsCount || 250}
        totalConfirmedOrders={confirmedOrders.length}
        totalDeliveredOrders={deliveredOrders.length}
        totalCODRevenue={totalCODRevenue}
      />
    </div>
  );
}
