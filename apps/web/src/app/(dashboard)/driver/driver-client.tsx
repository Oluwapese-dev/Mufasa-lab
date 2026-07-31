"use client";

import { useState, useTransition } from "react";
import { markDelivered, reportIssue } from "./actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Phone, MessageSquare, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { ConfirmModal } from "@/components/ui/confirm-modal";

export function DriverClient({ initialOrders }: { initialOrders: any[] }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const [confirmModalState, setConfirmModalState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const handleDeliver = (id: string) => {
    startTransition(async () => {
      const result = await markDelivered(id);
      if (result.error) {
        alert(result.error);
      } else {
        alert("Order marked as delivered!");
      }
    });
  };

  const handleIssue = (id: string) => {
    // In a real app, open a modal to ask for issue details
    setConfirmModalState({
      isOpen: true,
      title: "Report Delivery Issue",
      message: "Are you sure you want to return this order to the warehouse?",
      onConfirm: () => {
        startTransition(async () => {
          const result = await reportIssue(id, "Returned by driver");
          if (result.error) {
            alert(result.error);
          } else {
            alert("Order marked as returned.");
          }
        });
      }
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 pb-20">
      <ConfirmModal
        isOpen={confirmModalState.isOpen}
        title={confirmModalState.title}
        message={confirmModalState.message}
        onConfirm={() => {
          confirmModalState.onConfirm();
          setConfirmModalState(prev => ({ ...prev, isOpen: false }));
        }}
        onCancel={() => setConfirmModalState(prev => ({ ...prev, isOpen: false }))}
      />
      <div className="sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 px-4 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">🚚 My Deliveries</h1>
          <p className="text-sm text-slate-500">Updates sync automatically</p>
        </div>
        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
          ● ONLINE
        </Badge>
      </div>

      <div className="p-4 space-y-4 max-w-lg mx-auto w-full flex-1 overflow-y-auto">
        {initialOrders.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <CheckCircle2 className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <p className="font-medium">No active deliveries</p>
            <p className="text-sm">You're all caught up for now!</p>
          </div>
        ) : (
          initialOrders.map((order) => {
            const customerName = order.customers ? `${order.customers.first_name} ${order.customers.last_name}` : 'Unknown Customer';
            const phone = order.customers?.phone || order.customers?.whatsapp;

            return (
              <Card key={order.id} className="overflow-hidden border-slate-200 dark:border-white/10 shadow-sm bg-white dark:bg-slate-900">
                <CardContent className="p-0">
                  <div className="p-4 border-b border-slate-100 dark:border-white/5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white">{customerName}</h3>
                      <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 text-[10px] uppercase font-bold tracking-wider">
                        {order.status}
                      </Badge>
                    </div>
                    
                    <div className="flex items-start gap-2 text-slate-600 dark:text-slate-400 text-sm mt-3">
                      <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-slate-400" />
                      <span>{order.shipping_address || 'No address provided'}</span>
                    </div>

                    <div className="mt-4 flex items-center justify-between bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-100 dark:border-white/5">
                      <div className="text-sm text-slate-500">Amount to collect</div>
                      <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                        ₦{(order.total_amount || 0).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex divide-x divide-slate-100 dark:divide-white/5 bg-slate-50 dark:bg-slate-900/50">
                    <button 
                      className="flex-1 py-3 flex items-center justify-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      onClick={() => phone && window.open(`tel:${phone}`)}
                    >
                      <Phone className="w-4 h-4 text-blue-500" /> Call
                    </button>
                    <button 
                      className="flex-1 py-3 flex items-center justify-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      onClick={() => phone && window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}`)}
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-500" /> WhatsApp
                    </button>
                  </div>

                  <div className="p-4 grid grid-cols-2 gap-3">
                    <Button 
                      variant="outline" 
                      className="w-full text-rose-600 border-rose-200 hover:bg-rose-50"
                      onClick={() => handleIssue(order.id)}
                      disabled={isPending}
                    >
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Issue
                    </Button>
                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={() => handleDeliver(order.id)}
                      disabled={isPending}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Delivered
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
