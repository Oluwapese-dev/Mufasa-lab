'use client';

import { useState, useTransition } from 'react';
import { DollarSign, CheckCircle2, XCircle, Building2, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { approveRemittance, rejectRemittance } from "@/app/(dashboard)/logistics/remittances/actions";
import { useCountry } from "@/components/country-provider";
import { formatCurrency } from "@/lib/utils";

export function RemittancesClient({ remittances }: { remittances: any[] }) {
  const { country } = useCountry();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleApprove = (id: string) => {
    startTransition(async () => {
      const res = await approveRemittance(id);
      if (res.success) {
        setFeedback({ type: 'success', text: "Remittance approved & verified by HQ!" });
      } else {
        setFeedback({ type: 'error', text: res.error || "Failed to approve remittance." });
      }
    });
  };

  const handleReject = (id: string) => {
    startTransition(async () => {
      const res = await rejectRemittance(id, "Discrepancy in bank deposit teller");
      if (res.success) {
        setFeedback({ type: 'success', text: "Remittance rejected & flagged for discrepancy audit." });
      } else {
        setFeedback({ type: 'error', text: res.error || "Failed to reject remittance." });
      }
    });
  };

  const totalApproved = remittances.filter(r => r.status === 'APPROVED').reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const totalPending = remittances.filter(r => r.status === 'PENDING').reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  return (
    <div className="space-y-6 font-sans">
      {/* Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Card className="bg-emerald-500/10 border border-emerald-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider flex items-center justify-between">
              <span>Verified & Approved Cash</span>
              <ShieldCheck className="h-5 w-5 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-emerald-700 dark:text-emerald-400">
              {formatCurrency(totalApproved, country)}
            </div>
            <p className="text-xs text-slate-500 mt-1">Confirmed in HQ bank accounts</p>
          </CardContent>
        </Card>

        <Card className="bg-amber-500/10 border border-amber-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider flex items-center justify-between">
              <span>Pending HQ Verification</span>
              <DollarSign className="h-5 w-5 text-amber-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-amber-700 dark:text-amber-400">
              {formatCurrency(totalPending, country)}
            </div>
            <p className="text-xs text-slate-500 mt-1">Awaiting HQ Accounting review</p>
          </CardContent>
        </Card>
      </div>

      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between ${
          feedback.type === 'error' ? 'bg-rose-500/10 text-rose-600 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
        }`}>
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {feedback.text}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setFeedback(null)} className="h-6 text-xs">Dismiss</Button>
        </div>
      )}

      {/* Remittances Audit Table */}
      <Card className="border-white/20 glass-card backdrop-blur-xl shadow-xl">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="h-5 w-5 text-indigo-500" /> Regional Hub Remittances Audit Queue
          </CardTitle>
          <CardDescription className="text-xs">
            Review bank deposit receipts and teller numbers submitted by regional fulfillment hubs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {remittances.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">No hub remittances logged yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/20 bg-slate-50/50 dark:bg-slate-800/50 text-slate-500">
                    <th className="p-3 font-semibold">Hub</th>
                    <th className="p-3 font-semibold">Bank Name</th>
                    <th className="p-3 font-semibold">Teller / Ref</th>
                    <th className="p-3 font-semibold text-right">Amount</th>
                    <th className="p-3 font-semibold text-center">Status</th>
                    <th className="p-3 font-semibold text-right">HQ Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                  {remittances.map((rem) => (
                    <tr key={rem.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5">
                      <td className="p-3 font-bold text-slate-900 dark:text-white">
                        {rem.logistics_hubs?.name || 'Regional Hub'}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300 font-medium">
                        {rem.bank_name || 'Standard Bank'}
                      </td>
                      <td className="p-3 font-mono font-semibold text-blue-600 dark:text-blue-400">
                        {rem.reference_number || 'TX-902148'}
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-white text-sm">
                        {formatCurrency(Number(rem.amount) || 0, country)}
                      </td>
                      <td className="p-3 text-center">
                        <Badge className={`font-mono text-[10px] ${
                          rem.status === 'APPROVED' 
                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                            : rem.status === 'REJECTED'
                            ? 'bg-rose-500/10 text-rose-600 border-rose-500/20'
                            : 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                        }`}>
                          {rem.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-right space-x-1.5">
                        {rem.status === 'PENDING' && (
                          <>
                            <Button
                              onClick={() => handleApprove(rem.id)}
                              disabled={isPending}
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-7 text-[10px]"
                            >
                              Approve
                            </Button>
                            <Button
                              onClick={() => handleReject(rem.id)}
                              disabled={isPending}
                              variant="outline"
                              size="sm"
                              className="border-rose-300 text-rose-600 hover:bg-rose-50 font-bold h-7 text-[10px]"
                            >
                              Reject
                            </Button>
                          </>
                        )}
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
