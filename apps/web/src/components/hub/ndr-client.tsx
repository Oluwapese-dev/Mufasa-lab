'use client';

import { useState, useTransition } from 'react';
import { AlertTriangle, Calendar, RefreshCw, RotateCcw, MapPin, Phone, User, CheckCircle, Loader2, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { rescheduleNDROrder, returnToSender } from "@/app/hub/ndr/actions";
import { useRouter } from 'next/navigation';

export function NDRClient({ orders }: { orders: any[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleReschedule = () => {
    if (!selectedOrder || !rescheduleDate) return;
    startTransition(async () => {
      const res = await rescheduleNDROrder(selectedOrder.id, rescheduleDate, notes);
      if (res.success) {
        setFeedback({ type: 'success', text: `Order #${selectedOrder.id.slice(0, 8)} rescheduled for ${rescheduleDate}!` });
        setSelectedOrder(null);
        setNotes('');
        router.refresh();
      } else {
        setFeedback({ type: 'error', text: res.error || 'Failed to reschedule order.' });
      }
    });
  };

  const handleRTS = (orderId: string) => {
    startTransition(async () => {
      const res = await returnToSender(orderId);
      if (res.success) {
        setFeedback({ type: 'success', text: 'Order returned to sender / main warehouse!' });
        router.refresh();
      } else {
        setFeedback({ type: 'error', text: res.error || 'Failed to trigger Return to Sender.' });
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Reschedule Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-white dark:bg-slate-900 border border-amber-500/30 shadow-2xl animate-in zoom-in-95">
            <CardHeader className="border-b border-slate-100 dark:border-white/5">
              <CardTitle className="text-lg text-amber-600 dark:text-amber-400 flex items-center gap-2">
                <Calendar className="h-5 w-5" /> Schedule Delivery Re-attempt
              </CardTitle>
              <CardDescription>
                Order #{selectedOrder.id.slice(0, 8)} • Attempt {selectedOrder.ndr_attempts_count || 1} of 3
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Re-attempt Delivery Date
                </label>
                <Input 
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="font-mono font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Customer Instructions / Notes
                </label>
                <Textarea 
                  placeholder="e.g. Customer requested delivery after 4:00 PM."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setSelectedOrder(null)}>
                  Cancel
                </Button>
                <Button 
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                  onClick={handleReschedule}
                  disabled={isPending}
                >
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : "Confirm Re-attempt"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between ${
          feedback.type === 'error' ? 'bg-rose-500/10 border border-rose-500/20 text-rose-600' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600'
        }`}>
          <span className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" />
            {feedback.text}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setFeedback(null)} className="h-6 text-xs">Dismiss</Button>
        </div>
      )}

      {/* NDR Orders List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {orders.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-500 bg-white/40 dark:bg-slate-900/40 rounded-3xl border border-dashed border-slate-300 dark:border-white/10">
            <AlertTriangle className="h-12 w-12 mx-auto mb-3 opacity-30 text-amber-500" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">No Failed Delivery Reports (NDR)</p>
            <p className="text-xs mt-1">Orders with delivery issues or customer re-attempts will appear here.</p>
          </div>
        ) : (
          orders.map((order) => {
            const customer = order.customers || {};
            const name = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || 'Valued Customer';
            const attempts = order.ndr_attempts_count || 1;

            return (
              <Card key={order.id} className="border-amber-500/30 shadow-lg bg-white/70 dark:bg-slate-900/70 flex flex-col justify-between overflow-hidden">
                <CardHeader className="bg-amber-500/10 border-b border-amber-500/20 pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        {name}
                      </CardTitle>
                      <CardDescription className="text-slate-500 text-xs font-mono">
                        #{order.id.slice(0, 8)} • Phone: {customer.phone || 'No phone'}
                      </CardDescription>
                    </div>
                    <Badge className="bg-amber-500 text-slate-950 font-bold text-xs">
                      Attempt {attempts}/3
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-3 flex-1 text-xs">
                  <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300">
                    <strong className="block mb-0.5">Reason Code:</strong>
                    {order.ndr_code ? order.ndr_code.replace(/_/g, ' ') : 'Delivery Attempt Failed'}
                    {order.ndr_notes && <p className="mt-1 text-[11px] opacity-90">"{order.ndr_notes}"</p>}
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-white/5 text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-0.5">Address:</span>
                    <p className="flex items-start gap-1">
                      <MapPin className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
                      {order.shipping_address || 'No address'}
                    </p>
                  </div>

                  <div className="flex justify-between items-center bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300">COD Cash:</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 font-mono">
                      ₦{(order.total_amount || 0).toLocaleString()}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Button 
                      size="sm" 
                      onClick={() => setSelectedOrder(order)}
                      className="bg-amber-600 hover:bg-amber-700 text-white text-xs"
                      disabled={isPending}
                    >
                      <RefreshCw className="h-3.5 w-3.5 mr-1" /> Re-attempt
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleRTS(order.id)}
                      className="border-rose-300 text-rose-600 hover:bg-rose-50 text-xs"
                      disabled={isPending}
                    >
                      <RotateCcw className="h-3.5 w-3.5 mr-1" /> RTS (Return)
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
