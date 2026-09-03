'use client';

import { TrendingUp, DollarSign, Target, PieChart, ArrowRight, BarChart2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCountry } from "@/components/providers/country-provider";
import { formatCurrency } from "@/lib/utils";

export function FunnelAnalyticsClient({ 
  totalAdSpend, 
  totalLeads, 
  totalConfirmedOrders, 
  totalDeliveredOrders, 
  totalCODRevenue 
}: { 
  totalAdSpend: number; 
  totalLeads: number; 
  totalConfirmedOrders: number; 
  totalDeliveredOrders: number; 
  totalCODRevenue: number; 
}) {
  const { country } = useCountry();
  const cpl = totalLeads > 0 ? Math.round(totalAdSpend / totalLeads) : 0;
  const cpa = totalDeliveredOrders > 0 ? Math.round(totalAdSpend / totalDeliveredOrders) : 0;
  const roas = totalAdSpend > 0 ? (totalCODRevenue / totalAdSpend).toFixed(2) : '0.00';

  const confirmationRate = totalLeads > 0 ? Math.round((totalConfirmedOrders / totalLeads) * 100) : 0;
  const deliveryRate = totalConfirmedOrders > 0 ? Math.round((totalDeliveredOrders / totalConfirmedOrders) * 100) : 0;

  return (
    <div className="space-y-6 font-sans">
      {/* High Level ROAS & Marketing KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-500/30 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center justify-between">
              <span>Return on Ad Spend (ROAS)</span>
              <TrendingUp className="h-5 w-5 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-emerald-700 dark:text-emerald-300">
              {roas}x ROAS
            </div>
            <p className="text-xs text-slate-500 mt-1">{formatCurrency(totalCODRevenue, country)} Net Revenue vs {formatCurrency(totalAdSpend, country)} Ad Spend</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-indigo-500/5 border-blue-500/30 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider flex items-center justify-between">
              <span>Cost Per Lead (CPL)</span>
              <Target className="h-5 w-5 text-blue-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-blue-700 dark:text-blue-300">
              {formatCurrency(cpl, country)}
            </div>
            <p className="text-xs text-slate-500 mt-1">Average ad spend per lead acquired</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 border-purple-500/30 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider flex items-center justify-between">
              <span>Cost Per Acquisition (CPA)</span>
              <DollarSign className="h-5 w-5 text-purple-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-purple-700 dark:text-purple-300">
              {formatCurrency(cpa, country)}
            </div>
            <p className="text-xs text-slate-500 mt-1">Average ad cost per delivered order</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-50 dark:bg-slate-900 border-white/20 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Overall Delivery Rate</span>
              <BarChart2 className="h-5 w-5 text-indigo-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-slate-900 dark:text-white">
              {deliveryRate}%
            </div>
            <p className="text-xs text-slate-500 mt-1">{totalDeliveredOrders} delivered of {totalConfirmedOrders} confirmed</p>
          </CardContent>
        </Card>
      </div>

      {/* Visual Conversion Pipeline */}
      <Card className="border-white/20 glass-card backdrop-blur-xl shadow-xl">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">
            Full Conversion Funnel Stage Pipeline
          </CardTitle>
          <CardDescription className="text-xs">
            Visual stage progression from initial website landing page lead to final cash collection.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            {/* Stage 1 */}
            <div className="p-5 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-center space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase text-blue-500">STAGE 1</span>
              <h4 className="font-bold text-slate-900 dark:text-white text-base">Ad Form Leads</h4>
              <div className="text-2xl font-black font-mono text-blue-600 dark:text-blue-400">
                {totalLeads}
              </div>
              <p className="text-[11px] text-slate-500">Form Fills</p>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex justify-center text-slate-400">
              <ArrowRight className="h-6 w-6" />
            </div>

            {/* Stage 2 */}
            <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase text-amber-500">STAGE 2 ({confirmationRate}% Conv)</span>
              <h4 className="font-bold text-slate-900 dark:text-white text-base">Confirmed Orders</h4>
              <div className="text-2xl font-black font-mono text-amber-600 dark:text-amber-400">
                {totalConfirmedOrders}
              </div>
              <p className="text-[11px] text-slate-500">Call Center Confirmed</p>
            </div>

            {/* Stage 3 */}
            <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase text-emerald-500">STAGE 3 ({deliveryRate}% Delivered)</span>
              <h4 className="font-bold text-slate-900 dark:text-white text-base">Delivered & Collected</h4>
              <div className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                {totalDeliveredOrders}
              </div>
              <p className="text-[11px] text-slate-500">Cash in Bank</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
