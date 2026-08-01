'use client';

import { useState, useTransition } from 'react';
import { DollarSign, ArrowUpRight, CheckCircle, Clock, Plus, Building2, Loader2, ShieldCheck, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { submitRemittance } from "@/app/hub/finances/actions";
import { useRouter } from 'next/navigation';

export function HubFinancesClient({ 
  totalCODCollected, 
  totalRemitted, 
  unremittedBalance, 
  remittances 
}: { 
  totalCODCollected: number; 
  totalRemitted: number; 
  unremittedBalance: number; 
  remittances: any[]; 
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [amount, setAmount] = useState(unremittedBalance > 0 ? unremittedBalance.toString() : '');
  const [bankRef, setBankRef] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = () => {
    if (!amount || !bankRef) {
      setErrorMessage("Amount and Bank Reference are required.");
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('amount', amount);
      formData.append('bankReference', bankRef);
      formData.append('notes', notes);

      const result = await submitRemittance(formData);
      if (result.success) {
        setIsModalOpen(false);
        setBankRef('');
        setNotes('');
        router.refresh();
      } else {
        setErrorMessage(result.error || "Failed to submit remittance.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Remittance Submission Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-white dark:bg-slate-900 border border-blue-500/30 shadow-2xl animate-in zoom-in-95">
            <CardHeader className="border-b border-slate-100 dark:border-white/5">
              <CardTitle className="text-lg text-blue-600 dark:text-blue-400 flex items-center gap-2">
                <DollarSign className="h-5 w-5" /> Submit Remittance to HQ
              </CardTitle>
              <CardDescription>Log cash transfer to company bank account.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {errorMessage && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs rounded-lg">
                  {errorMessage}
                </div>
              )}
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Remittance Amount (₦)
                </label>
                <Input 
                  type="number"
                  placeholder="e.g. 150000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="font-mono font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Bank Reference / Session ID / Teller No.
                </label>
                <Input 
                  placeholder="e.g. TRF/GTB/20260801/99412"
                  value={bankRef}
                  onChange={(e) => setBankRef(e.target.value)}
                  className="font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Notes / Payment Details (Optional)
                </label>
                <Textarea 
                  placeholder="e.g. GTBank transfer for July 31 deliveries."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleSubmit}
                  disabled={isPending}
                >
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : "Submit to HQ"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-emerald-500/10 border border-emerald-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider flex items-center justify-between">
              <span>Total COD Cash Collected</span>
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-emerald-700 dark:text-emerald-400">
              ₦{totalCODCollected.toLocaleString()}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Collected across all delivered orders
            </p>
          </CardContent>
        </Card>

        <Card className="bg-blue-500/10 border border-blue-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wider flex items-center justify-between">
              <span>Total Remitted to HQ</span>
              <CheckCircle className="h-4 w-4 text-blue-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-blue-700 dark:text-blue-400">
              ₦{totalRemitted.toLocaleString()}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Transferred & acknowledged by HQ
            </p>
          </CardContent>
        </Card>

        <Card className="bg-amber-500/10 border border-amber-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider flex items-center justify-between">
              <span>Unremitted Balance</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-amber-700 dark:text-amber-400">
              ₦{unremittedBalance.toLocaleString()}
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-slate-500">Cash in hand</span>
              <Button size="sm" onClick={() => setIsModalOpen(true)} className="h-7 text-xs bg-amber-600 hover:bg-amber-700 text-white">
                <Plus className="h-3.5 w-3.5 mr-1" /> Remit Cash
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Remittance Log History Table */}
      <Card className="border-slate-200 dark:border-white/10 shadow-lg bg-white/60 dark:bg-slate-900/60 backdrop-blur-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-500" /> Remittance Audit Log
            </CardTitle>
            <CardDescription>History of cash transfers submitted to headquarters.</CardDescription>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="h-4 w-4 mr-1.5" /> Log New Remittance
          </Button>
        </CardHeader>
        <CardContent>
          {remittances.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              No remittances logged yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-800/50 text-slate-500">
                    <th className="p-3 font-semibold">Date</th>
                    <th className="p-3 font-semibold">Bank Reference</th>
                    <th className="p-3 font-semibold">Notes</th>
                    <th className="p-3 font-semibold">Status</th>
                    <th className="p-3 font-semibold text-right">Amount (₦)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                  {remittances.map((rem) => (
                    <tr key={rem.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5">
                      <td className="p-3 text-slate-600 dark:text-slate-400">
                        {new Date(rem.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-3 font-mono font-semibold text-blue-600 dark:text-blue-400">
                        {rem.bank_reference}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-400 max-w-[200px] truncate">
                        {rem.notes || '—'}
                      </td>
                      <td className="p-3">
                        <Badge className={
                          rem.status === 'APPROVED' ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" :
                          rem.status === 'REJECTED' ? "bg-rose-500/10 text-rose-600 border-rose-500/20" :
                          "bg-amber-500/10 text-amber-600 border-amber-500/20"
                        }>
                          {rem.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900 dark:text-white">
                        ₦{(rem.amount || 0).toLocaleString()}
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
