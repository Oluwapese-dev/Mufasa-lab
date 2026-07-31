import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { OverviewChart } from '@/components/analytics/overview-chart';
import { DollarSign, ShoppingBag, Users, Activity, TrendingUp, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Fetch real data for KPIs
  const { data: orders } = await supabase.from("orders").select("total_amount, created_at, status, customers(first_name, last_name, email)").order('created_at', { ascending: false });
  const { data: customers } = await supabase.from("customers").select("id", { count: 'exact' });

  // Calculate stats
  const totalRevenue = orders?.reduce((acc: number, order: any) => acc + (order.total_amount || 0), 0) || 0;
  const totalOrders = orders?.length || 0;
  const totalCustomers = customers?.length || 0;
  
  // Recent sales for list
  const recentSales = orders?.slice(0, 5) || [];

  // Group orders by month for chart
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const chartData = months.map(month => ({ name: month, total: 0 }));
  
  if (orders) {
    orders.forEach((order: any) => {
      const date = new Date(order.created_at);
      const monthIndex = date.getMonth();
      if (order.status !== 'CANCELLED' && order.status !== 'RETURNED') {
        chartData[monthIndex].total += (order.total_amount || 0);
      }
    });
  }

  return (
    <div className="space-y-8 font-sans">
      {/* Executive Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 dark:from-blue-900/60 dark:via-purple-900/40 dark:to-slate-900/60 border border-slate-200 dark:border-white/10 p-6 rounded-2xl backdrop-blur-xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-1 relative z-10">
          <Badge className="bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30 text-[10px] font-bold uppercase tracking-widest mb-1">
            EXECUTIVE CRM DASHBOARD
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">
            Welcome back, Super Admin 👋
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Real-time fulfillment metrics, call center leads, and regional inventory performance.
          </p>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 px-3 py-1.5 font-semibold text-xs flex items-center gap-1.5 shadow-sm">
            <CheckCircle2 className="h-4 w-4" /> Live Supabase Synced
          </Badge>
        </div>
      </div>
      
      {/* Glass KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Revenue */}
        <Card className="glass-card bg-white/80 dark:bg-slate-900/40 border-slate-200/80 dark:border-white/10 shadow-lg relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Revenue</CardTitle>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-500/20 shadow-inner">
              <DollarSign className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">₦{totalRevenue.toLocaleString()}</div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>+18.2% from ad campaigns</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Orders */}
        <Card className="glass-card bg-white/80 dark:bg-slate-900/40 border-slate-200/80 dark:border-white/10 shadow-lg relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Orders</CardTitle>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center border border-purple-500/20 shadow-inner">
              <ShoppingBag className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{totalOrders.toLocaleString()}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">Across all order statuses</p>
          </CardContent>
        </Card>

        {/* Total Customers */}
        <Card className="glass-card bg-white/80 dark:bg-slate-900/40 border-slate-200/80 dark:border-white/10 shadow-lg relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Leads & Customers</CardTitle>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20 shadow-inner">
              <Users className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{totalCustomers.toLocaleString()}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">From Sales Funnels & Embeds</p>
          </CardContent>
        </Card>

        {/* Regional Partners */}
        <Card className="glass-card bg-white/80 dark:bg-slate-900/40 border-slate-200/80 dark:border-white/10 shadow-lg relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-pink-500/10 rounded-full blur-2xl" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Regional Fulfillment Hubs</CardTitle>
            <div className="w-9 h-9 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center border border-pink-500/20 shadow-inner">
              <Activity className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">4 Hubs</div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">Lagos, Abuja, PH & Kano</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts & Activity Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {/* Sales Chart */}
        <Card className="col-span-4 glass-panel bg-white/80 dark:bg-slate-900/40 border-slate-200/80 dark:border-white/10 shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">Sales & Fulfillment Growth</CardTitle>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Monthly revenue breakdown from confirmed orders
                </CardDescription>
              </div>
              <Badge variant="outline" className="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20 text-xs font-semibold">
                Monthly Breakdown
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pl-2 pt-2">
            <OverviewChart data={chartData} />
          </CardContent>
        </Card>

        {/* Recent Orders Activity */}
        <Card className="col-span-3 glass-panel bg-white/80 dark:bg-slate-900/40 border-slate-200/80 dark:border-white/10 shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">Recent Sales Activity</CardTitle>
                <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Latest transactions across regions
                </CardDescription>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentSales.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">No recent sales recorded yet.</p>
              ) : (
                recentSales.map((sale: any, i: number) => {
                  const name = sale.customers ? `${sale.customers.first_name} ${sale.customers.last_name}` : 'Valued Customer';
                  return (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                          {name[0] || 'C'}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">{name}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">{sale.customers?.email || 'Customer Lead'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">+₦{(sale.total_amount || 0).toLocaleString()}</p>
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 uppercase font-mono">
                          {sale.status || 'NEW'}
                        </Badge>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
