'use client';

import { useState, useTransition } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Loader2, Filter, X, Phone, MapPin, Package, CalendarDays, CheckCircle, MessageSquare, XCircle, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { updateOrderStatus, deleteOrder } from '@/app/(dashboard)/orders/actions';
import { confirmOrder, markOrderCancelled, scheduleOrder } from '@/app/(dashboard)/call-center/actions';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from "@/components/ui/textarea";
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { Trash2 } from 'lucide-react';

const formatPhoneWithCountryCode = (phone: string) => {
  let clean = (phone || '').replace(/[^0-9]/g, '');
  if (clean.startsWith('0')) {
    clean = '234' + clean.slice(1);
  } else if (clean.length === 10 && !clean.startsWith('234')) {
    clean = '234' + clean;
  }
  return `+${clean}`;
};

const STATUSES = ['NEW', 'CONFIRMED', 'PACKED', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'RETURNED', 'CANCELLED'];

function getStatusBadge(status: string) {
  switch (status.toUpperCase()) {
    case "NEW": return <Badge variant="secondary" className="bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/30">New</Badge>;
    case "CONFIRMED": return <Badge variant="secondary" className="bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30">Confirmed</Badge>;
    case "IN_TRANSIT": return <Badge variant="secondary" className="bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-500/30">In Transit</Badge>;
    case "DELIVERED": return <Badge variant="secondary" className="bg-green-500/20 text-green-700 dark:text-green-300 border-green-500/30">Delivered</Badge>;
    case "CANCELLED": return <Badge variant="destructive" className="bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/30">Cancelled</Badge>;
    default: return <Badge variant="outline" className="capitalize">{status.replace('_', ' ')}</Badge>;
  }
}

export function ScheduledOrdersClient({ initialOrders, title }: { initialOrders: any[], title: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");

  const [cancelModalState, setCancelModalState] = useState<{
    isOpen: boolean;
    orderId: string;
    reason: string;
  }>({ isOpen: false, orderId: '', reason: '' });

  const [scheduleModalState, setScheduleModalState] = useState<{
    isOpen: boolean;
    orderId: string;
    date: string;
    comment: string;
  }>({ isOpen: false, orderId: '', date: '', comment: '' });

  const [alertState, setAlertState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'success' | 'error';
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'success',
  });

  const filteredOrders = initialOrders.filter((order) => {
    const searchString = `${order.id} ${order.customers?.first_name} ${order.customers?.last_name}`.toLowerCase();
    const matchesSearch = searchString.includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "ALL" || order.status === statusFilter;
    
    let matchesDate = true;
    if (dateFrom || dateTo) {
      const orderDate = new Date(order.scheduled_date || order.created_at).getTime();
      if (dateFrom && orderDate < new Date(dateFrom).getTime()) matchesDate = false;
      if (dateTo) {
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999);
        if (orderDate > toDate.getTime()) matchesDate = false;
      }
    }

    let matchesAmount = true;
    if (minAmount) matchesAmount = matchesAmount && Number(order.total_amount) >= Number(minAmount);
    if (maxAmount) matchesAmount = matchesAmount && Number(order.total_amount) <= Number(maxAmount);

    return matchesSearch && matchesStatus && matchesDate && matchesAmount;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("ALL");
    setDateFrom("");
    setDateTo("");
    setMinAmount("");
    setMaxAmount("");
  };

  const handleStatusChange = (orderId: string, newStatus: string) => {
    startTransition(async () => {
      await updateOrderStatus(orderId, newStatus);
      router.refresh();
    });
  };

  const handleDelete = () => {
    if (!orderToDelete) return;
    startTransition(async () => {
      try {
        await deleteOrder(orderToDelete);
        setOrderToDelete(null);
        setSelectedOrder(null);
        router.refresh();
      } catch (error) {
        console.error("Failed to delete order:", error);
      }
    });
  };

  const handleConfirmAction = (id: string) => {
    startTransition(async () => {
      try {
        await confirmOrder(id);
        setAlertState({ isOpen: true, title: "Success", message: "Order successfully confirmed and moved to dispatch!", type: 'success' });
        router.refresh();
      } catch (err: any) {
        setAlertState({ isOpen: true, title: "Error", message: err.message || "Failed to confirm order.", type: 'error' });
      }
    });
  };

  const handleCancelSubmit = () => {
    if (!cancelModalState.reason) return;
    
    startTransition(async () => {
      try {
        await markOrderCancelled(cancelModalState.orderId, cancelModalState.reason);
        setAlertState({ isOpen: true, title: "Success", message: "Order cancelled.", type: 'success' });
        setCancelModalState({ isOpen: false, orderId: '', reason: '' });
        router.refresh();
      } catch (err: any) {
        setAlertState({ isOpen: true, title: "Error", message: err.message || "Failed to cancel order.", type: 'error' });
      }
    });
  };

  const handleScheduleSubmit = () => {
    if (!scheduleModalState.date) return;
    
    startTransition(async () => {
      try {
        await scheduleOrder(scheduleModalState.orderId, scheduleModalState.date, scheduleModalState.comment);
        setAlertState({ isOpen: true, title: "Success", message: "Order scheduled.", type: 'success' });
        setScheduleModalState({ isOpen: false, orderId: '', date: '', comment: '' });
        router.refresh();
      } catch (err: any) {
        setAlertState({ isOpen: true, title: "Error", message: err.message || "Failed to schedule order.", type: 'error' });
      }
    });
  };

  const openWhatsApp = (order: any, customerName: string, phoneNum: string) => {
    const formattedPhone = formatPhoneWithCountryCode(phoneNum);
    const formattedWhatsapp = order.customers?.whatsapp 
      ? formatPhoneWithCountryCode(order.customers.whatsapp) 
      : formattedPhone;
    
    const itemsText = (order.order_items || []).map((item: any) => `${item.product_name}-${item.quantity}`).join('\n');
    const totalAmount = `₦${(order.total_amount || 0).toLocaleString()}`;
    const address = order.shipping_address || 'Address not specified';
    const state = order.customers?.state ? `+${order.customers.state}` : '';
    const date = new Date(order.scheduled_date || order.created_at).toLocaleDateString();

    const message = encodeURIComponent(
      `${date}\n` +
      `${customerName}\n` +
      `${formattedPhone}, ${formattedWhatsapp}\n` +
      `${address} ${state}\n` +
      `${itemsText}\n` +
      `${totalAmount}(Payment on Delivery)\n` +
      `Special Message`
    );
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  const handleExportCSV = () => {
    const csvContent = [
      ["Order ID", "Customer Name", "Status", "Total Amount", "Date"],
      ...filteredOrders.map(o => [
        o.id,
        `${o.customers?.first_name || ''} ${o.customers?.last_name || ''}`,
        o.status,
        o.total_amount,
        o.scheduled_date ? new Date(o.scheduled_date).toISOString() : ''
      ])
    ].map(e => e.join(",")).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "orders_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* CANCEL MODAL */}
      {cancelModalState.isOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md glass-panel shadow-2xl">
            <CardHeader>
              <CardTitle className="text-lg text-rose-600">Cancel Order</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Reason for Cancellation</label>
                <Textarea 
                  placeholder="e.g. Customer changed mind, unreachable, etc." 
                  value={cancelModalState.reason}
                  onChange={(e) => setCancelModalState(prev => ({ ...prev, reason: e.target.value }))}
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setCancelModalState({ isOpen: false, orderId: '', reason: '' })}>
                  Close
                </Button>
                <Button variant="destructive" onClick={handleCancelSubmit} disabled={isPending || !cancelModalState.reason.trim()}>
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Cancel"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* SCHEDULE MODAL */}
      {scheduleModalState.isOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md glass-panel shadow-2xl">
            <CardHeader>
              <CardTitle className="text-lg text-blue-600 flex items-center gap-2">
                <CalendarDays className="h-5 w-5" /> Schedule Follow-up
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Scheduled Date & Time</label>
                <Input 
                  type="datetime-local" 
                  value={scheduleModalState.date}
                  onChange={(e) => setScheduleModalState(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Additional Comments (Optional)</label>
                <Textarea 
                  placeholder="e.g. Call back after 2pm..." 
                  value={scheduleModalState.comment}
                  onChange={(e) => setScheduleModalState(prev => ({ ...prev, comment: e.target.value }))}
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setScheduleModalState({ isOpen: false, orderId: '', date: '', comment: '' })}>
                  Close
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleScheduleSubmit} disabled={isPending || !scheduleModalState.date}>
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Schedule"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ALERT MODAL */}
      {alertState.isOpen && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className={`w-full max-w-sm bg-white dark:bg-slate-900 shadow-2xl animate-in zoom-in-95 border ${alertState.type === 'error' ? 'border-rose-500/20' : 'border-emerald-500/20'}`}>
            <div className="p-5 text-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${alertState.type === 'error' ? 'bg-rose-500/10' : 'bg-emerald-500/10'}`}>
                {alertState.type === 'error' ? (
                  <XCircle className="w-6 h-6 text-rose-500" />
                ) : (
                  <CheckCircle className="w-6 h-6 text-emerald-500" />
                )}
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{alertState.title}</h3>
              <p className="text-sm text-slate-500 mb-6">{alertState.message}</p>
              
              <Button 
                onClick={() => setAlertState({ isOpen: false, title: '', message: '', type: 'success' })} 
                className={`w-full text-white ${alertState.type === 'error' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
              >
                Dismiss
              </Button>
            </div>
          </Card>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">{title}</h2>
        <div className="flex items-center gap-3">
          <Button onClick={handleExportCSV} className="bg-white/10 hover:bg-white/20 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 shadow-sm backdrop-blur-md transition-all">
            Export CSV
          </Button>
          <Button onClick={() => router.push('/orders/new')} className="bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20">
            Create New Order
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-full max-w-sm shadow-sm rounded-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Search by ID or customer..." 
              className="pl-8 bg-white/40 dark:bg-slate-900/40 backdrop-blur-3xl border-white/60 dark:border-white/10 focus-visible:ring-blue-500/50 transition-all" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button 
            variant="outline" 
            onClick={() => setShowFilters(!showFilters)}
            className={`glass-panel border-white/20 flex items-center gap-2 ${showFilters ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30' : ''}`}
          >
            <Filter className="h-4 w-4" />
            Filters
          </Button>
        </div>

        {showFilters && (
          <div className="glass-panel border-white/20 p-5 rounded-xl shadow-sm animate-in fade-in slide-in-from-top-2 border border-slate-200 dark:border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Advanced Filters</h3>
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
                <X className="h-3 w-3 mr-1" /> Clear All
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Status</label>
                <select 
                  className="w-full bg-white/40 dark:bg-black/20 p-2 text-sm rounded-md border border-slate-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-900 dark:text-white"
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                >
                  <option value="ALL" className="bg-white dark:bg-slate-800">All Statuses</option>
                  {STATUSES.map(s => (
                    <option key={s} value={s} className="bg-white dark:bg-slate-800">{s.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Date From</label>
                <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="bg-white/40 dark:bg-black/20 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Date To</label>
                <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="bg-white/40 dark:bg-black/20 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Amount Range (₦)</label>
                <div className="flex items-center gap-2">
                  <Input type="number" placeholder="Min" value={minAmount} onChange={e => setMinAmount(e.target.value)} className="bg-white/40 dark:bg-black/20 text-sm" />
                  <span className="text-slate-400">-</span>
                  <Input type="number" placeholder="Max" value={maxAmount} onChange={e => setMaxAmount(e.target.value)} className="bg-white/40 dark:bg-black/20 text-sm" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6">
        {filteredOrders.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 shadow-xl">
            <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4 opacity-80" />
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white">All Caught Up!</h3>
            <p className="text-slate-500 mt-2">No scheduled orders matching your criteria.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredOrders.map((order: any) => {
              const customer = order.customers || {};
              const name = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || 'Valued Customer';
              const rawPhone = customer.phone || customer.whatsapp || 'No phone provided';
              const formattedPhone = rawPhone !== 'No phone provided' ? formatPhoneWithCountryCode(rawPhone) : rawPhone;
              const formattedWhatsapp = customer.whatsapp ? formatPhoneWithCountryCode(customer.whatsapp) : formattedPhone;
              const items = order.order_items || [];

              return (
                <Card 
                  key={order.id} 
                  className="overflow-hidden border-slate-200 dark:border-white/10 shadow-lg hover:shadow-xl transition-all duration-300 bg-white/60 dark:bg-slate-900/60 flex flex-col justify-between backdrop-blur-md cursor-pointer"
                  onClick={() => setSelectedOrder(order)}
                >
                  <CardHeader className="bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-white/5 pb-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">{name}</CardTitle>
                        <CardDescription className="text-slate-500 text-xs font-mono mt-0.5">
                          Order #{order.id.slice(0, 8)}
                        </CardDescription>
                      </div>
                      <Badge className="bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 text-[10px] font-bold uppercase">
                        SCHEDULED
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4 flex-1">
                    <div className="space-y-2">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                          <span className="font-semibold text-base">{formattedPhone}</span>
                          <a 
                            href={`tel:${formattedPhone}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1 rounded-md border border-blue-200 dark:border-blue-800/50 hover:bg-blue-100 transition-colors"
                          >
                            <Phone className="h-3.5 w-3.5" /> Call Now
                          </a>
                        </div>
                        <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                          <span className="font-semibold text-base text-emerald-600 dark:text-emerald-400">
                            {formattedWhatsapp} <span className="text-xs text-slate-400 font-normal">(WhatsApp)</span>
                          </span>
                          <a 
                            href={`https://wa.me/${formattedWhatsapp.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-800/50 hover:bg-emerald-100 transition-colors"
                          >
                            <Phone className="h-3.5 w-3.5" /> WA Call
                          </a>
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 border border-slate-100 dark:border-white/5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-slate-800 dark:text-slate-200 block">Delivery Address:</span>
                          {order.shipping_address || 'Address not specified'}
                        </div>
                      </div>

                      {items.length > 0 && (
                        <div className="p-3 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 border border-slate-100 dark:border-white/5 text-xs">
                          <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mb-1.5">
                            <Package className="h-3.5 w-3.5 text-blue-500" />
                            <span>Product Details:</span>
                          </div>
                          {items.map((item: any, i: number) => (
                            <div key={i} className="flex justify-between text-slate-600 dark:text-slate-400">
                              <span>{item.quantity}x {item.product_name}</span>
                              <span className="font-semibold text-slate-800 dark:text-slate-200">₦{(item.price || 0).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex justify-between items-center bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
                        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Total Amount:</span>
                        <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                          ₦{(order.total_amount || 0).toLocaleString()}
                        </span>
                      </div>

                      {order.scheduled_date && (
                        <div className="p-3 rounded-lg bg-blue-50/50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/30 text-xs">
                          <div className="font-semibold text-blue-800 dark:text-blue-200 flex items-center gap-1.5 mb-1">
                            <CalendarDays className="h-3.5 w-3.5" />
                            <span>Scheduled For:</span>
                          </div>
                          <div className="text-blue-700 dark:text-blue-300 mb-1">
                            {new Date(order.scheduled_date).toLocaleString()}
                          </div>
                          {order.follow_up_comment && (
                            <div className="text-slate-600 dark:text-slate-400 mt-1.5 italic">
                              "{order.follow_up_comment}"
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    
                    {/* Actions */}
                    <div className="space-y-2 pt-2 mt-4 border-t border-slate-100 dark:border-white/5">
                      <Button 
                        variant="outline"
                        className="w-full text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-900/50 dark:text-emerald-400"
                        onClick={(e) => { e.stopPropagation(); openWhatsApp(order, name, rawPhone); }}
                      >
                        <MessageSquare className="mr-2 h-4 w-4 text-emerald-500" /> Share Details via WhatsApp
                      </Button>

                      <div className="grid grid-cols-3 gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-900/50 dark:text-rose-400 text-xs px-0"
                          onClick={(e) => { e.stopPropagation(); setCancelModalState({ isOpen: true, orderId: order.id, reason: '' }); }}
                          disabled={isPending}
                        >
                          <XCircle className="mr-1 h-3.5 w-3.5" /> Cancel
                        </Button>
                        <Button 
                          variant="outline"
                          size="sm"
                          className="border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-900/50 dark:text-blue-400 text-xs px-0"
                          onClick={(e) => { e.stopPropagation(); setScheduleModalState({ isOpen: true, orderId: order.id, date: '', comment: '' }); }}
                          disabled={isPending}
                        >
                          <CalendarDays className="mr-1 h-3.5 w-3.5" /> Schedule
                        </Button>
                        <Button 
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 text-xs px-0"
                          onClick={(e) => { e.stopPropagation(); handleConfirmAction(order.id); }}
                          disabled={isPending}
                        >
                          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle className="mr-1 h-3.5 w-3.5" />}
                          Confirm
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="glass-panel border-white/20 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-2xl text-slate-900 dark:text-white">Order #{selectedOrder?.id.split('-')[0]}</DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400">
              Placed on {selectedOrder && new Date(selectedOrder.created_at).toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Customer</h4>
                  <p className="font-semibold text-base text-slate-800 dark:text-slate-200">
                    {selectedOrder.customers?.first_name} {selectedOrder.customers?.last_name}
                  </p>
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</h4>
                  <div className="pt-1">{getStatusBadge(selectedOrder.status)}</div>
                </div>
                <div className="space-y-2 col-span-2 mt-2">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Follow-Up Comment</h4>
                  <p className="text-sm text-amber-700 dark:text-amber-300 bg-amber-500/10 dark:bg-amber-500/20 p-4 rounded-xl border border-amber-500/30 font-semibold shadow-inner">
                    {selectedOrder.follow_up_comment || "No comment provided."}
                  </p>
                </div>
                <div className="space-y-2 col-span-2 mt-2">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Shipping Address</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 bg-white/40 dark:bg-black/20 p-4 rounded-xl border border-white/50 dark:border-white/10 shadow-inner">
                    {selectedOrder.shipping_address || "No shipping address provided."}
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-200 dark:border-white/10 pt-4 mt-2">
                <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Order Items</h4>
                <div className="space-y-3">
                  {selectedOrder.order_items && selectedOrder.order_items.length > 0 ? (
                    selectedOrder.order_items.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center bg-white/40 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-200 dark:border-white/5">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{item.product_name}</span>
                          <span className="text-sm text-slate-500 dark:text-slate-400">Qty: {item.quantity} × ₦{item.price?.toLocaleString()}</span>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white">₦{(item.quantity * item.price).toLocaleString()}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 italic">No items found for this order.</p>
                  )}
                </div>
              </div>
              
              <div className="border-t border-slate-200 dark:border-white/10 pt-6 mt-4">
                <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Financial Summary</h4>
                <div className="flex justify-between items-center bg-blue-500/5 dark:bg-blue-500/10 p-5 rounded-xl border border-blue-500/20 shadow-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Total Amount Paid</span>
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">₦{selectedOrder.total_amount?.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-end pt-4 gap-3 border-t border-slate-200 dark:border-white/10 mt-4">
                <Button variant="destructive" className="bg-red-500 hover:bg-red-600 shadow-md shadow-red-500/20" onClick={() => setOrderToDelete(selectedOrder.id)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Order
                </Button>
              </div>

            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {orderToDelete && (
        <ConfirmModal
          isOpen={!!orderToDelete}
          onCancel={() => setOrderToDelete(null)}
          onConfirm={handleDelete}
          title="Delete Order"
          message={`Are you sure you want to delete order #${orderToDelete.split('-')[0]}? This action cannot be undone.`}
          confirmText={isPending ? "Deleting..." : "Delete"}
          isDestructive={true}
        />
      )}
    </div>
  );
}
