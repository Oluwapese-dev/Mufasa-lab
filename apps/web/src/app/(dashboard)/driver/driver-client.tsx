"use client";

import { useState, useTransition } from "react";
import { markDelivered, reportIssue } from "./actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Phone, MessageSquare, AlertTriangle, CheckCircle2, Navigation, Package, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { ConfirmModal } from "@/components/ui/confirm-modal";

export function DriverClient({ initialOrders }: { initialOrders: any[] }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'COMPLETED'>('ACTIVE');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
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

  const [errorModalState, setErrorModalState] = useState<{
    isOpen: boolean;
    message: string;
  }>({
    isOpen: false,
    message: '',
  });

  const [issueModalState, setIssueModalState] = useState<{
    isOpen: boolean;
    orderId: string | null;
    reason: string;
  }>({
    isOpen: false,
    orderId: null,
    reason: 'Customer not available',
  });

  const handleDeliver = (id: string) => {
    setConfirmModalState({
      isOpen: true,
      title: "Confirm Delivery",
      message: "Are you sure you want to mark this package as DELIVERED to the customer? This cannot be easily undone.",
      onConfirm: () => {
        startTransition(async () => {
          const result = await markDelivered(id);
          if (result.error) {
            setErrorModalState({ isOpen: true, message: result.error });
          } else {
            router.refresh();
          }
        });
      }
    });
  };

  const submitIssue = () => {
    if (!issueModalState.orderId) return;
    
    const id = issueModalState.orderId;
    const reason = issueModalState.reason;

    setIssueModalState(prev => ({ ...prev, isOpen: false }));
    startTransition(async () => {
      const result = await reportIssue(id, reason);
      if (result.error) {
        setErrorModalState({ isOpen: true, message: result.error });
      } else {
        router.refresh();
      }
    });
  };

  // Filter logic
  const filteredOrders = initialOrders.filter(order => {
    const isCompletedTab = activeTab === 'COMPLETED';
    const isOrderCompleted = order.status === 'DELIVERED' || order.status === 'RETURNED';
    
    if (isCompletedTab && !isOrderCompleted) return false;
    if (!isCompletedTab && isOrderCompleted) return false;

    const customerName = order.customers ? `${order.customers.first_name} ${order.customers.last_name}`.toLowerCase() : '';
    const address = (order.shipping_address || '').toLowerCase();
    const query = searchQuery.toLowerCase();

    return customerName.includes(query) || address.includes(query) || order.id.toLowerCase().includes(query);
  });

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 pb-20 relative">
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

      {/* ERROR MODAL */}
      {errorModalState.isOpen && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-sm bg-white dark:bg-slate-900 border border-rose-500/20 shadow-2xl animate-in zoom-in-95">
            <div className="p-5 text-center">
              <div className="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6 text-rose-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Action Failed</h3>
              <p className="text-sm text-slate-500 mb-6">{errorModalState.message}</p>
              
              <Button 
                onClick={() => setErrorModalState({ isOpen: false, message: '' })} 
                className="w-full bg-rose-600 hover:bg-rose-700 text-white"
              >
                Dismiss
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* ISSUE MODAL */}
      {issueModalState.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-2xl animate-in zoom-in-95">
            <div className="p-5">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Report Delivery Issue</h3>
              <p className="text-sm text-slate-500 mb-4">Select the reason for marking this delivery as failed.</p>
              
              <select 
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-lg p-3 text-sm text-slate-900 dark:text-white mb-6 focus:ring-2 focus:ring-rose-500/50 outline-none"
                value={issueModalState.reason}
                onChange={e => setIssueModalState(prev => ({ ...prev, reason: e.target.value }))}
              >
                <option value="Customer not available">Customer not available</option>
                <option value="Customer rejected order">Customer rejected order</option>
                <option value="Wrong address / Cannot locate">Wrong address / Cannot locate</option>
                <option value="Vehicle breakdown">Vehicle breakdown</option>
                <option value="Other">Other</option>
              </select>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setIssueModalState(prev => ({ ...prev, isOpen: false }))}>Cancel</Button>
                <Button onClick={submitIssue} disabled={isPending} className="bg-rose-600 hover:bg-rose-700 text-white">Confirm Issue</Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* HEADER */}
      <div className="sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 px-4 py-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              🚚 My Deliveries
            </h1>
            <p className="text-xs text-slate-500 font-medium">Updates sync automatically</p>
          </div>
          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 px-2 py-1 flex items-center gap-1.5 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> ONLINE
          </Badge>
        </div>

        {/* TABS & SEARCH */}
        <div className="flex flex-col gap-3">
          <div className="flex bg-slate-100 dark:bg-slate-800/50 p-1 rounded-xl">
            <button 
              className={`flex-1 py-1.5 text-sm font-semibold rounded-lg transition-all ${activeTab === 'ACTIVE' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              onClick={() => setActiveTab('ACTIVE')}
            >
              Active
            </button>
            <button 
              className={`flex-1 py-1.5 text-sm font-semibold rounded-lg transition-all ${activeTab === 'COMPLETED' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
              onClick={() => setActiveTab('COMPLETED')}
            >
              Completed
            </button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search by name, address, or ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-900 dark:text-white placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      <div className="p-4 w-full max-w-7xl mx-auto flex-1 overflow-y-auto">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16 text-slate-500 max-w-lg mx-auto">
            <CheckCircle2 className="w-16 h-16 mx-auto text-slate-300 dark:text-slate-700 mb-4 opacity-50" />
            <p className="font-bold text-lg text-slate-600 dark:text-slate-400">No {activeTab === 'ACTIVE' ? 'active deliveries' : 'completed deliveries'}</p>
            <p className="text-sm mt-1">{activeTab === 'ACTIVE' ? "You're all caught up for now!" : "Check back later when you finish a trip."}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.map((order) => {
              const customerName = order.customers ? `${order.customers.first_name} ${order.customers.last_name}` : 'Unknown Customer';
            const phone = order.customers?.phone || order.customers?.whatsapp;
            const isCompleted = order.status === 'DELIVERED' || order.status === 'RETURNED';

            return (
              <Card key={order.id} className={`overflow-hidden border-slate-200 dark:border-white/10 shadow-lg ${isCompleted ? 'bg-slate-50/50 dark:bg-slate-900/50 opacity-80' : 'bg-white dark:bg-slate-900'}`}>
                <CardContent className="p-0">
                  <div className="p-4 border-b border-slate-100 dark:border-white/5">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-tight">{customerName}</h3>
                      <Badge variant="secondary" className={`text-[10px] uppercase font-bold tracking-wider ${
                        order.status === 'DELIVERED' ? 'bg-emerald-500/10 text-emerald-600' :
                        order.status === 'RETURNED' ? 'bg-rose-500/10 text-rose-600' :
                        'bg-blue-500/10 text-blue-600'
                      }`}>
                        {order.status}
                      </Badge>
                    </div>
                    
                    <div className="flex items-start gap-2 text-slate-600 dark:text-slate-400 text-sm mt-2">
                      <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-blue-500" />
                      <span className="font-medium">{order.shipping_address || 'No address provided'}</span>
                    </div>

                    {/* Ordered Items List */}
                    {order.order_items && order.order_items.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                          <Package className="w-3 h-3" /> Items to Deliver
                        </div>
                        <ul className="space-y-1.5">
                          {order.order_items.map((item: any, idx: number) => (
                            <li key={idx} className="flex justify-between text-sm">
                              <span className="text-slate-700 dark:text-slate-300"><span className="font-bold text-slate-900 dark:text-white">{item.quantity}x</span> {item.product_name}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="mt-4 flex items-center justify-between bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                      <div className="text-sm font-medium text-slate-500">Amount to collect</div>
                      <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                        ₦{(order.total_amount || 0).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {!isCompleted && (
                    <>
                      <div className="flex divide-x divide-slate-100 dark:divide-white/5 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-white/5">
                        <button 
                          className="flex-1 py-3.5 flex items-center justify-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                          onClick={() => phone && window.open(`tel:${phone}`)}
                        >
                          <Phone className="w-4 h-4 text-blue-500" /> Call
                        </button>
                        <button 
                          className="flex-1 py-3.5 flex items-center justify-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                          onClick={() => phone && window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}`)}
                        >
                          <MessageSquare className="w-4 h-4 text-emerald-500" /> Chat
                        </button>
                        <button 
                          className="flex-1 py-3.5 flex items-center justify-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors bg-blue-500/5 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400"
                          onClick={() => order.shipping_address && window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(order.shipping_address)}`, '_blank')}
                        >
                          <Navigation className="w-4 h-4" /> Navigate
                        </button>
                      </div>

                      <div className="p-4 grid grid-cols-2 gap-3">
                        <Button 
                          variant="outline" 
                          className="w-full text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 font-bold"
                          onClick={() => setIssueModalState({ isOpen: true, orderId: order.id, reason: 'Customer not available' })}
                          disabled={isPending}
                        >
                          <AlertTriangle className="w-4 h-4 mr-2" />
                          Issue
                        </Button>
                        <Button 
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/20"
                          onClick={() => handleDeliver(order.id)}
                          disabled={isPending}
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Delivered
                        </Button>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
          </div>
        )}
      </div>
    </div>
  );
}
