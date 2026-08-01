'use client';

import { useState, useTransition } from 'react';
import { Award, DollarSign, Users, CheckCircle, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { markCommissionPaid } from "@/app/(dashboard)/staff/commissions/actions";

export function CommissionsClient({ leaderboard, totalCommissionsEarned }: { leaderboard: any[]; totalCommissionsEarned: number }) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handlePayCommission = (agentId: string, name: string, amount: number) => {
    startTransition(async () => {
      const res = await markCommissionPaid(agentId, amount);
      if (res.success) {
        setFeedback({ type: 'success', text: `Commission of ₦${amount.toLocaleString()} marked PAID for ${name}!` });
      } else {
        setFeedback({ type: 'error', text: res.error || 'Failed to update commission payout.' });
      }
    });
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Commission KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="bg-emerald-500/10 border border-emerald-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider flex items-center justify-between">
              <span>Total Commissions Earned</span>
              <DollarSign className="h-5 w-5 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-emerald-700 dark:text-emerald-400">
              ₦{totalCommissionsEarned.toLocaleString()}
            </div>
            <p className="text-xs text-slate-500 mt-1">Earned by Call Center Agents</p>
          </CardContent>
        </Card>

        <Card className="bg-amber-500/10 border border-amber-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider flex items-center justify-between">
              <span>Top Agent Sales Target</span>
              <Award className="h-5 w-5 text-amber-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-amber-700 dark:text-amber-400">
              {leaderboard[0]?.confirmedCount || 0} Orders
            </div>
            <p className="text-xs text-slate-500 mt-1">Leader: {leaderboard[0]?.name || 'No agent'}</p>
          </CardContent>
        </Card>

        <Card className="bg-blue-500/10 border border-blue-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider flex items-center justify-between">
              <span>Commission Rate</span>
              <TrendingUp className="h-5 w-5 text-blue-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-blue-700 dark:text-blue-400">
              ₦1,000 / Order
            </div>
            <p className="text-xs text-slate-500 mt-1">Paid per confirmed & delivered order</p>
          </CardContent>
        </Card>
      </div>

      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between ${
          feedback.type === 'error' ? 'bg-rose-500/10 text-rose-600 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
        }`}>
          <span className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" />
            {feedback.text}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setFeedback(null)} className="h-6 text-xs">Dismiss</Button>
        </div>
      )}

      {/* Leaderboard Table */}
      <Card className="border-slate-200 dark:border-white/10 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl shadow-xl">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" /> Call Center Gamified Sales Leaderboard
          </CardTitle>
          <CardDescription className="text-xs">
            Real-time agent sales performance, confirmed orders, and earned commission payouts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {leaderboard.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">No agent sales data recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-800/50 text-slate-500">
                    <th className="p-3 font-semibold">Rank</th>
                    <th className="p-3 font-semibold">Agent Name</th>
                    <th className="p-3 font-semibold text-center">Confirmed Orders</th>
                    <th className="p-3 font-semibold text-right">Commission (₦)</th>
                    <th className="p-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                  {leaderboard.map((agent, idx) => (
                    <tr key={agent.id || idx} className="hover:bg-slate-50/50 dark:hover:bg-white/5">
                      <td className="p-3 font-bold text-slate-500">
                        {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : '#' + (idx + 1)}
                      </td>
                      <td className="p-3 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className="h-4 w-4 text-blue-500" />
                        {agent.name}
                      </td>
                      <td className="p-3 text-center">
                        <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 font-mono">
                          {agent.confirmedCount} sales
                        </Badge>
                      </td>
                      <td className="p-3 text-right font-mono font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                        ₦{(agent.commissionEarned || 0).toLocaleString()}
                      </td>
                      <td className="p-3 text-right">
                        <Button
                          onClick={() => handlePayCommission(agent.id, agent.name, agent.commissionEarned)}
                          disabled={isPending || agent.commissionEarned === 0}
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-8 text-[11px]"
                        >
                          Mark Paid
                        </Button>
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
