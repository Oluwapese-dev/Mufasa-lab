'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, CheckCircle, XCircle, Clock, Loader2, MessageSquare } from "lucide-react";
import { useRouter } from 'next/navigation';
import { confirmOrder, markOrderCancelled } from '@/app/(dashboard)/call-center/actions';

export function CallCenterClient({ pendingOrders }: { pendingOrders: any[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleConfirm = (id: string) => {
    startTransition(async () => {
      try {
        await confirmOrder(id);
        router.refresh();
      } catch (err) {
        console.error(err);
      }
    });
  };

  const handleCancel = (id: string) => {
    if(confirm("Are you sure you want to cancel this order?")) {
      startTransition(async () => {
        try {
          await markOrderCancelled(id, "Customer rejected or unreachable");
          router.refresh();
        } catch (err) {
          console.error(err);
        }
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">Call Center Queue</h2>
          <p className="text-sm text-slate-500 mt-1">
            New orders from the sales funnel requiring phone confirmation.
          </p>
        </div>
        <div className="bg-blue-500/10 text-blue-600 dark:text-blue-400 px-4 py-2 rounded-full font-semibold border border-blue-500/20 shadow-sm flex items-center gap-2">
          <Clock className="h-4 w-4" /> {pendingOrders.length} Pending Leads
        </div>
      </div>

      {pendingOrders.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-xl border border-white/20 shadow-xl">
          <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4 opacity-80" />
          <h3 className="text-2xl font-bold text-slate-800 dark:text-white">All Caught Up!</h3>
          <p className="text-slate-500 mt-2">The call queue is empty. Great job!</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {pendingOrders.map((order) => {
            const customer = order.customers || {};
            const name = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || 'Unknown Customer';
            const phone = customer.phone || 'No phone provided';
            
            return (
              <Card key={order.id} className="glass-panel overflow-hidden border-white/20 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="bg-white/5 border-b border-white/10 pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">{name}</CardTitle>
                      <CardDescription className="text-slate-500 mt-1 font-mono text-xs">
                        Order #{order.id.split('-')[0]}
                      </CardDescription>
                    </div>
                    <span className="px-2 py-1 bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold rounded-full border border-amber-500/30">
                      NEW LEAD
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                      <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-sm">
                        <Phone className="h-5 w-5 text-blue-500" />
                      </div>
                      <span className="font-medium text-lg">{phone}</span>
                    </div>
                    
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-white/5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-1">Delivery Address:</span>
                      {order.shipping_address}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <Button 
                      variant="outline" 
                      className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-900/20"
                      onClick={() => handleCancel(order.id)}
                      disabled={isPending}
                    >
                      <XCircle className="mr-2 h-4 w-4" /> Cancel
                    </Button>
                    <Button 
                      className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"
                      onClick={() => handleConfirm(order.id)}
                      disabled={isPending}
                    >
                      {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                      Confirm
                    </Button>
                  </div>
                  <Button variant="ghost" className="w-full text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 mt-2">
                    <MessageSquare className="mr-2 h-4 w-4" /> Open WhatsApp
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
