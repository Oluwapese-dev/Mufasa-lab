'use client';

import { useState, useTransition } from 'react';
import { QrCode, Search, Package, MapPin, CheckCircle, Truck, Archive, Loader2, ArrowRight, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { updateHubOrderStatus } from "@/app/hub/orders/actions";
import { useRouter } from 'next/navigation';

export function HubScannerClient({ orders }: { orders: any[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [scanInput, setScanInput] = useState('');
  const [activeOrder, setActiveOrder] = useState<any | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleScan = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = scanInput.trim().toLowerCase();
    if (!query) return;

    const matched = orders.find(o => 
      o.id.toLowerCase().includes(query) || 
      (o.customers?.phone && o.customers.phone.includes(query)) ||
      (o.customers?.first_name && o.customers.first_name.toLowerCase().includes(query))
    );

    if (matched) {
      setActiveOrder(matched);
      setMessage({ type: 'success', text: `Package found for #${matched.id.slice(0, 8)}` });
    } else {
      setActiveOrder(null);
      setMessage({ type: 'error', text: `No package found matching "${scanInput}".` });
    }
  };

  const handleQuickStatusUpdate = (newStatus: string) => {
    if (!activeOrder) return;
    startTransition(async () => {
      const result = await updateHubOrderStatus(activeOrder.id, newStatus);
      if (result.success) {
        setMessage({ type: 'success', text: `Status updated to ${newStatus.replace(/_/g, ' ')}!` });
        setActiveOrder((prev: any) => (prev ? { ...prev, status: newStatus } : null));
        router.refresh();
      } else {
        setMessage({ type: 'error', text: result.error || "Failed to update package status." });
      }
    });
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Scanner Input Panel */}
      <Card className="border-blue-500/30 shadow-xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <QrCode className="h-6 w-6 text-blue-500" /> Package & Waybill Scanner
          </CardTitle>
          <CardDescription>Scan package barcode or type Order ID to quickly update status.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleScan} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input 
                placeholder="Scan barcode or type Order ID (e.g. 908a2cb)..." 
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                className="pl-10 h-12 text-base font-mono bg-white dark:bg-black/30 border-slate-200 dark:border-white/10 focus:ring-blue-500"
                autoFocus
              />
            </div>
            <Button type="submit" className="h-12 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold">
              Scan Package
            </Button>
          </form>

          {message && (
            <div className={`mt-4 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              message.type === 'error' ? 'bg-rose-500/10 border border-rose-500/20 text-rose-600' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600'
            }`}>
              {message.type === 'error' ? <XCircle className="h-4 w-4 shrink-0" /> : <CheckCircle className="h-4 w-4 shrink-0" />}
              {message.text}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Scanned Package Result Card */}
      {activeOrder && (
        <Card className="border-emerald-500/30 shadow-2xl bg-white dark:bg-slate-900 overflow-hidden animate-in zoom-in-95">
          <CardHeader className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-white/5 pb-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-mono font-semibold text-blue-500 uppercase tracking-widest">Scanned Package</p>
                <CardTitle className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                  #{activeOrder.id.slice(0, 8).toUpperCase()}
                </CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Recipient: {activeOrder.customers?.first_name} {activeOrder.customers?.last_name} ({activeOrder.customers?.phone || 'No phone'})
                </p>
              </div>
              <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 font-mono text-sm px-3 py-1">
                {activeOrder.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-white/5 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-1">Destination Address:</span>
              <p className="flex items-start gap-1">
                <MapPin className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                {activeOrder.shipping_address || 'Address not specified'}
              </p>
            </div>

            <div className="flex justify-between items-center bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">COD Cash to Collect:</span>
              <span className="text-xl font-black font-mono text-emerald-700 dark:text-emerald-400">
                ₦{(activeOrder.total_amount || 0).toLocaleString()}
              </span>
            </div>

            {/* Quick Transition Action Buttons */}
            <div className="pt-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">1-Click Fast Status Transition</p>
              <div className="grid grid-cols-3 gap-3">
                <Button 
                  disabled={isPending || activeOrder.status === 'PACKED'}
                  onClick={() => handleQuickStatusUpdate('PACKED')}
                  className="bg-purple-600 hover:bg-purple-700 text-white text-xs h-11"
                >
                  <Archive className="h-4 w-4 mr-1" /> Mark Packed
                </Button>
                <Button 
                  disabled={isPending || activeOrder.status === 'IN_TRANSIT'}
                  onClick={() => handleQuickStatusUpdate('IN_TRANSIT')}
                  className="bg-sky-600 hover:bg-sky-700 text-white text-xs h-11"
                >
                  <Truck className="h-4 w-4 mr-1" /> Mark In Transit
                </Button>
                <Button 
                  disabled={isPending || activeOrder.status === 'DELIVERED'}
                  onClick={() => handleQuickStatusUpdate('DELIVERED')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-11"
                >
                  <CheckCircle className="h-4 w-4 mr-1" /> Mark Delivered
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
