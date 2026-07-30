import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, DollarSign, Users, Download, Calendar } from "lucide-react";
import { supabase } from "@/lib/supabase";

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  // Fetch real order data
  const { data: orders, error } = await supabase.from('orders').select('status, total_amount');
  
  let totalRevenue = 0;
  let totalOrders = 0;
  let convertedOrders = 0;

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
    });
  }

  const conversionRate = totalOrders > 0 ? ((convertedOrders / totalOrders) * 100).toFixed(1) : "0.0";
  
  // Format revenue
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Performance & Operational Analytics</h2>
          <p className="text-sm text-slate-500">Real-time business intelligence across sales funnels, call-center conversion, and logistics SLAs.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="glass-panel flex items-center gap-2">
            <Calendar className="h-4 w-4" /> Last 30 Days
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
            <CardTitle className="text-sm font-medium text-slate-500">Call Center Handle Time</CardTitle>
            <Users className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">3m 12s</div>
            <p className="text-xs text-slate-500 mt-1">Average per customer call</p>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Return Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">2.1%</div>
            <p className="text-xs text-slate-500 mt-1">Within SLA targets</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="glass-panel border-white/20">
          <CardHeader>
            <CardTitle>Sales Channel Attribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { channel: "Facebook / Instagram Ads", percentage: "58%", revenue: "$72,413.00" },
              { channel: "TikTok Ads Funnel", percentage: "24%", revenue: "$29,964.00" },
              { channel: "Call Center Direct Sales", percentage: "12%", revenue: "$14,982.00" },
              { channel: "Organic & WhatsApp Referral", percentage: "6%", revenue: "$7,491.00" },
            ].map((c, i) => (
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
            {[
              { region: "Lagos Metropolitan Zone", avgHours: "18 hrs", status: "Optimal" },
              { region: "Abuja Capital Territory", avgHours: "26 hrs", status: "Good" },
              { region: "Port Harcourt Belt", avgHours: "34 hrs", status: "Average" },
              { region: "Kano & Northern Hubs", avgHours: "48 hrs", status: "Needs Review" },
            ].map((r, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/30 dark:bg-slate-900/30 border border-white/10">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{r.region}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{r.avgHours}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 font-medium">{r.status}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
