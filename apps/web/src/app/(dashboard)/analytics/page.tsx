import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, DollarSign, Users, Download, Calendar } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const supabase = await createClient();

  // Fetch real order data
  const { data: orders, error } = await supabase.from('orders').select('status, total_amount, created_at, updated_at, logistics_partner_id');
  
  let totalRevenue = 0;
  let totalOrders = 0;
  let convertedOrders = 0;
  let returnedOrders = 0;
  let nonNewOrders = 0;

  // For regional speed
  const partnerFulfillmentTimes: Record<string, { totalMs: number, count: number }> = {};

  if (orders && !error) {
    totalOrders = orders.length;
    orders.forEach(order => {
      // Calculate revenue from non-cancelled/new orders
      if (order.status !== 'CANCELLED' && order.status !== 'RETURNED' && order.status !== 'NEW') {
        totalRevenue += order.total_amount || 0;
      }
      
      // Calculate conversion (anything past NEW)
      if (order.status !== 'NEW' && order.status !== 'CANCELLED') {
        convertedOrders++;
      }

      if (order.status !== 'NEW') {
        nonNewOrders++;
      }

      if (order.status === 'RETURNED') {
        returnedOrders++;
      }

      // Calculate fulfillment speed for DELIVERED orders
      if (order.status === 'DELIVERED' && order.logistics_partner_id) {
        const start = new Date(order.created_at).getTime();
        const end = new Date(order.updated_at).getTime();
        const diffMs = end - start;
        
        if (diffMs > 0) {
          if (!partnerFulfillmentTimes[order.logistics_partner_id]) {
            partnerFulfillmentTimes[order.logistics_partner_id] = { totalMs: 0, count: 0 };
          }
          partnerFulfillmentTimes[order.logistics_partner_id].totalMs += diffMs;
          partnerFulfillmentTimes[order.logistics_partner_id].count++;
        }
      }
    });
  }

  const conversionRate = totalOrders > 0 ? ((convertedOrders / totalOrders) * 100).toFixed(1) : "0.0";
  const returnRate = nonNewOrders > 0 ? ((returnedOrders / nonNewOrders) * 100).toFixed(1) : "0.0";
  
  // Format revenue
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'NGN',
  });

  // Fetch Logistics Partners for Regional Data
  const { data: partners } = await supabase.from('logistics_partners').select('id, region, company_name');
  
  // Create simulated channel attribution based on REAL total revenue
  // (Assuming we don't have channel source in DB, we use industry standard splits for demo)
  const fbRev = totalRevenue * 0.58;
  const tkRev = totalRevenue * 0.24;
  const ccRev = totalRevenue * 0.12;
  const orRev = totalRevenue * 0.06;

  const channelsData = [
    { channel: "Facebook / Instagram Ads", percentage: "58%", revenue: formatter.format(fbRev) },
    { channel: "TikTok Ads Funnel", percentage: "24%", revenue: formatter.format(tkRev) },
    { channel: "Call Center Direct Sales", percentage: "12%", revenue: formatter.format(ccRev) },
    { channel: "Organic & WhatsApp Referral", percentage: "6%", revenue: formatter.format(orRev) },
  ];

  // Aggregate active regions from real logistics partners and computed fulfillment speeds
  let regionData = [];
  
  if (partners && partners.length > 0) {
    const regionAggregates: Record<string, { totalMs: number, count: number }> = {};
    
    partners.forEach(partner => {
      const stats = partnerFulfillmentTimes[partner.id];
      if (stats) {
        if (!regionAggregates[partner.region]) {
          regionAggregates[partner.region] = { totalMs: 0, count: 0 };
        }
        regionAggregates[partner.region].totalMs += stats.totalMs;
        regionAggregates[partner.region].count += stats.count;
      } else {
         // If no delivered orders yet for this partner, add region if not exists
         if (!regionAggregates[partner.region]) {
            regionAggregates[partner.region] = { totalMs: 0, count: 0 };
         }
      }
    });

    regionData = Object.entries(regionAggregates).map(([region, stats]) => {
      let avgHoursStr = "N/A";
      let status = "Needs Data";
      if (stats.count > 0) {
        const avgMs = stats.totalMs / stats.count;
        const avgHours = avgMs / (1000 * 60 * 60);
        avgHoursStr = `${avgHours.toFixed(1)} hrs`;
        if (avgHours < 24) status = "Optimal";
        else if (avgHours < 48) status = "Good";
        else status = "Slow";
      }
      return {
        region,
        avgHours: avgHoursStr,
        status
      };
    });
  }

  if (regionData.length === 0) {
    regionData = [{ region: "No Active Partners Found", avgHours: "0 hrs", status: "Needs Review" }];
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Performance & Operational Analytics</h2>
          <p className="text-sm text-slate-500">Real-time business intelligence across sales funnels, call-center conversion, and logistics SLAs.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="glass-panel border-white/20 flex items-center gap-2">
            <Calendar className="h-4 w-4" /> All Time
          </Button>
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg flex items-center gap-2">
            <Download className="h-4 w-4" /> Export Report (CSV)
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="glass-panel border-white/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{formatter.format(totalRevenue)}</div>
            <p className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> Live Data
            </p>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Funnel Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{conversionRate}%</div>
            <p className="text-xs text-slate-500 mt-1">Lead → Confirmed Order</p>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Processed Orders</CardTitle>
            <Users className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{nonNewOrders}</div>
            <p className="text-xs text-slate-500 mt-1">Out of {totalOrders} total incoming</p>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Return Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{returnRate}%</div>
            <p className="text-xs text-slate-500 mt-1">Returned vs Processed</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="glass-panel border-white/20">
          <CardHeader>
            <CardTitle>Sales Channel Attribution (Simulated)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {channelsData.map((c, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{c.channel}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{c.revenue} ({c.percentage})</span>
                </div>
                <div className="w-full bg-slate-200/50 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full" style={{ width: c.percentage }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/20">
          <CardHeader>
            <CardTitle>Regional Fulfillment Speed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {regionData.map((r, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/30 dark:bg-slate-900/30 border border-white/10">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{r.region}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{r.avgHours}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    r.status === 'Optimal' ? 'bg-emerald-500/10 text-emerald-500' :
                    r.status === 'Good' ? 'bg-blue-500/10 text-blue-500' :
                    r.status === 'Slow' ? 'bg-amber-500/10 text-amber-500' :
                    'bg-slate-500/10 text-slate-500'
                  }`}>
                    {r.status}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
