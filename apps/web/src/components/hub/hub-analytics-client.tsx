'use client';

import { BarChart3, TrendingUp, CheckCircle2, AlertTriangle, Award, Users, DollarSign, PieChart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function HubAnalyticsClient({ 
  totalOrders, 
  deliveredCount, 
  returnedCount, 
  inTransitCount,
  deliveredCODTotal,
  driverLeaderboard
}: { 
  totalOrders: number; 
  deliveredCount: number; 
  returnedCount: number; 
  inTransitCount: number;
  deliveredCODTotal: number;
  driverLeaderboard: any[];
}) {
  const successRate = totalOrders > 0 ? Math.round((deliveredCount / totalOrders) * 100) : 0;
  const returnRate = totalOrders > 0 ? Math.round((returnedCount / totalOrders) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-emerald-500/10 border border-emerald-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider flex items-center justify-between">
              <span>Delivery Success Rate</span>
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-emerald-700 dark:text-emerald-400">
              {successRate}%
            </div>
            <p className="text-xs text-slate-500 mt-1">{deliveredCount} of {totalOrders} orders delivered</p>
          </CardContent>
        </Card>

        <Card className="bg-rose-500/10 border border-rose-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider flex items-center justify-between">
              <span>NDR Return Rate</span>
              <AlertTriangle className="h-4 w-4 text-rose-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-rose-700 dark:text-rose-400">
              {returnRate}%
            </div>
            <p className="text-xs text-slate-500 mt-1">{returnedCount} failed / returned orders</p>
          </CardContent>
        </Card>

        <Card className="bg-blue-500/10 border border-blue-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider flex items-center justify-between">
              <span>Total Delivered COD Cash</span>
              <DollarSign className="h-4 w-4 text-blue-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-blue-700 dark:text-blue-400">
              ₦{deliveredCODTotal.toLocaleString()}
            </div>
            <p className="text-xs text-slate-500 mt-1">Cash collected at customer doorsteps</p>
          </CardContent>
        </Card>

        <Card className="bg-purple-500/10 border border-purple-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-purple-700 dark:text-purple-300 uppercase tracking-wider flex items-center justify-between">
              <span>Active In Transit</span>
              <BarChart3 className="h-4 w-4 text-purple-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-purple-700 dark:text-purple-400">
              {inTransitCount}
            </div>
            <p className="text-xs text-slate-500 mt-1">Currently on delivery runs</p>
          </CardContent>
        </Card>
      </div>

      {/* Driver Performance Leaderboard */}
      <Card className="border-slate-200 dark:border-white/10 shadow-lg bg-white/60 dark:bg-slate-900/60 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" /> Driver Performance Leaderboard
          </CardTitle>
          <CardDescription>Performance metrics and total cash collected by local delivery drivers.</CardDescription>
        </CardHeader>
        <CardContent>
          {driverLeaderboard.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs">
              No driver performance data recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-800/50 text-slate-500">
                    <th className="p-3 font-semibold">Rank</th>
                    <th className="p-3 font-semibold">Driver Name</th>
                    <th className="p-3 font-semibold text-center">Delivered</th>
                    <th className="p-3 font-semibold text-right">Total Cash Collected (₦)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                  {driverLeaderboard.map((driver, idx) => (
                    <tr key={driver.id || idx} className="hover:bg-slate-50/50 dark:hover:bg-white/5">
                      <td className="p-3 font-bold text-slate-500">
                        {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`}
                      </td>
                      <td className="p-3 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className="h-4 w-4 text-blue-500" />
                        {driver.name}
                      </td>
                      <td className="p-3 text-center">
                        <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 font-mono">
                          {driver.deliveredCount} pkgs
                        </Badge>
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-white text-sm">
                        ₦{(driver.totalCOD || 0).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
