'use client';

import { useState, useTransition } from 'react';
import { Truck, Phone, Navigation, CheckCircle, AlertTriangle, ShieldCheck, Key, XCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { updateHubOrderStatus, reportNDR } from "@/app/hub/orders/actions";
import { useRouter } from 'next/navigation';
import { useCountry } from "@/components/country-provider";
import { formatCurrency } from "@/lib/utils";

export function DriverAppClient({ orders, driverName }: { orders: any[]; driverName: string }) {
  const router = useRouter();
  const { country } = useCountry();
  const [isPending, startTransition] = useTransition();
  const [activeModalOrder, setActiveModalOrder] = useState<any | null>(null);
  const [modalType, setModalType] = useState<'DELIVER' | 'NDR' | null>(null);
  
  // Deliver Modal State
  const [otpInput, setOtpInput] = useState('');
  const [podNotes, setPodNotes] = useState('');

  // NDR Modal State
  const [ndrReason, setNdrReason] = useState('CUSTOMER_UNREACHABLE');
  const [ndrNotes, setNdrNotes] = useState('');

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleCompleteDelivery = () => {
    if (!activeModalOrder) return;
    startTransition(async () => {
      const res = await updateHubOrderStatus(activeModalOrder.id, 'DELIVERED', {
        otpInput: otpInput.trim(),
        podNotes: podNotes.trim()
      });

      if (res.success) {
        setMessage({ type: 'success', text: `Delivery confirmed for #${activeModalOrder.id.slice(0, 8)}!` });
        setActiveModalOrder(null);
        setModalType(null);
        setOtpInput('');
        setPodNotes('');
        router.refresh();
      } else {
        setMessage({ type: 'error', text: res.error || "Delivery validation failed." });
      }
    });
  };

  const handleReportNDR = () => {
    if (!activeModalOrder) return;
    startTransition(async () => {
      const res = await reportNDR(activeModalOrder.id, ndrReason, ndrNotes);
      if (res.success) {
        setMessage({ type: 'success', text: 'Non-Delivery report logged.' });
        setActiveModalOrder(null);
        setModalType(null);
        setNdrNotes('');
        router.refresh();
      } else {
        setMessage({ type: 'error', text: res.error || "Failed to log NDR." });
      }
    });
  };

  return (
    <div className="max-w-md mx-auto space-y-4 pb-12">
      {/* Driver Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-5 rounded-3xl text-white shadow-xl flex justify-between items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-200 block">Driver Mobile Hub</span>
          <h2 className="text-xl font-extrabold flex items-center gap-2 mt-0.5">
            <Truck className="h-5 w-5" /> {driverName || 'Courier Driver'}
          </h2>
        </div>
        <Badge className="bg-white/20 text-white font-mono text-sm px-3 py-1 border-none">
          {orders.length} Packages
        </Badge>
      </div>

      {message && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between ${
          message.type === 'error' ? 'bg-rose-500/10 border border-rose-500/20 text-rose-600' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600'
        }`}>
          <span className="flex items-center gap-2">
            {message.type === 'error' ? <XCircle className="h-4 w-4 shrink-0" /> : <CheckCircle className="h-4 w-4 shrink-0" />}
            {message.text}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setMessage(null)} className="h-6 text-xs">Dismiss</Button>
        </div>
      )}

      {/* Complete Delivery Modal with OTP */}
      {modalType === 'DELIVER' && activeModalOrder && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-sm glass-card border-emerald-500/30 shadow-2xl animate-in zoom-in-95">
            <CardHeader className="border-b border-slate-100 dark:border-white/5 pb-3">
              <CardTitle className="text-lg text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5" /> Confirm Delivery & COD
              </CardTitle>
              <CardDescription>
                Collect {formatCurrency(activeModalOrder.total_amount || 0, country)} cash from customer.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-center">
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 block">Required COD Cash:</span>
                <span className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(activeModalOrder.total_amount || 0, country)}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1 flex items-center gap-1">
                  <Key className="h-3.5 w-3.5 text-blue-500" /> Customer 4-Digit Delivery OTP
                </label>
                <Input 
                  type="text"
                  maxLength={4}
                  placeholder="e.g. 4829"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  className="font-mono font-bold text-center text-lg tracking-widest"
                />
                {activeModalOrder.delivery_otp && (
                  <p className="text-[10px] text-slate-400 mt-1 text-center font-mono">
                    (Hint for demo: OTP is {activeModalOrder.delivery_otp})
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Delivery Notes / Receiver Name (Optional)
                </label>
                <Input 
                  placeholder="e.g. Handed to sister Mary"
                  value={podNotes}
                  onChange={(e) => setPodNotes(e.target.value)}
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => { setActiveModalOrder(null); setModalType(null); }} className="flex-1">
                  Cancel
                </Button>
                <Button 
                  onClick={handleCompleteDelivery}
                  disabled={isPending}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Complete Delivery"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Report NDR Modal */}
      {modalType === 'NDR' && activeModalOrder && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-sm glass-card border-amber-500/30 shadow-2xl animate-in zoom-in-95">
            <CardHeader className="border-b border-slate-100 dark:border-white/5 pb-3">
              <CardTitle className="text-lg text-amber-600 dark:text-amber-400 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" /> Report Non-Delivery (NDR)
              </CardTitle>
              <CardDescription>
                Log failed attempt for #{activeModalOrder.id.slice(0, 8)}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Reason Code
                </label>
                <select
                  value={ndrReason}
                  onChange={(e) => setNdrReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-white/20 bg-white dark:bg-slate-800 text-xs font-semibold"
                >
                  <option value="CUSTOMER_UNREACHABLE">Customer Unreachable / Switched Off</option>
                  <option value="WRONG_ADDRESS">Wrong Address / Out of Zone</option>
                  <option value="INSUFFICIENT_CASH">Customer Lacks Cash</option>
                  <option value="CUSTOMER_RESCHEDULED">Customer Requested Reschedule</option>
                  <option value="REFUSED_ORDER">Customer Rejected Package</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Additional Notes
                </label>
                <Textarea 
                  placeholder="e.g. Called 3 times, no answer."
                  value={ndrNotes}
                  onChange={(e) => setNdrNotes(e.target.value)}
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => { setActiveModalOrder(null); setModalType(null); }} className="flex-1">
                  Cancel
                </Button>
                <Button 
                  onClick={handleReportNDR}
                  disabled={isPending}
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-bold"
                >
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Log NDR Attempt"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Package List */}
      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="py-12 text-center text-slate-500 glass-card rounded-3xl border border-dashed border-white/20">
            <Truck className="h-10 w-10 mx-auto mb-2 opacity-30" />
            <p className="font-semibold">No assigned packages for today.</p>
          </div>
        ) : (
          orders.map((order) => {
            const customer = order.customers || {};
            const phone = customer.phone || '';
            const address = order.shipping_address || 'No address specified';

            return (
              <Card key={order.id} className="border-white/20 shadow-md glass-card rounded-2xl overflow-hidden">
                <CardContent className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {customer.first_name} {customer.last_name}
                      </h3>
                    </div>
                    <Badge className="bg-sky-500/10 text-sky-600 border-sky-500/20 font-mono text-xs">
                      {order.status}
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-1.5">
                    <Navigation className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                    {address}
                  </p>

                  <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl text-xs">
                    <span className="font-semibold text-slate-500">Collect Cash:</span>
                    <span className="font-extrabold text-emerald-600 font-mono text-base">
                      {formatCurrency(order.total_amount || 0, country)}
                    </span>
                  </div>

                  {/* 1-Tap Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {phone && (
                      <a href={`tel:${phone}`} className="w-full">
                        <Button variant="outline" className="w-full h-10 border-blue-200 text-blue-600 hover:bg-blue-50 text-xs font-bold">
                          <Phone className="h-4 w-4 mr-1.5" /> Call Customer
                        </Button>
                      </a>
                    )}
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer" className="w-full">
                      <Button variant="outline" className="w-full h-10 border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold">
                        <Navigation className="h-4 w-4 mr-1.5 text-blue-500" /> GPS Maps
                      </Button>
                    </a>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Button 
                      onClick={() => { setActiveModalOrder(order); setModalType('DELIVER'); }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-11 text-xs shadow-md shadow-emerald-500/20"
                    >
                      <CheckCircle className="h-4 w-4 mr-1" /> Delivered
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => { setActiveModalOrder(order); setModalType('NDR'); }}
                      className="border-amber-300 text-amber-700 hover:bg-amber-50 font-bold h-11 text-xs"
                    >
                      <AlertTriangle className="h-4 w-4 mr-1" /> Failed / NDR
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
