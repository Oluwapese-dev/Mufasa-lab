'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Phone, CheckCircle, XCircle, Clock, Loader2, MessageSquare, MapPin, Package, Search, CalendarDays } from "lucide-react";
import { useRouter } from 'next/navigation';
import { confirmOrder, markOrderCancelled, scheduleOrder } from '@/app/(dashboard)/call-center/actions';
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Textarea } from "@/components/ui/textarea";

const formatPhoneWithCountryCode = (phone: string) => {
  let clean = (phone || '').replace(/[^0-9]/g, '');
  if (clean.startsWith('0')) {
    clean = '234' + clean.slice(1);
  } else if (clean.length === 10 && !clean.startsWith('234')) {
    clean = '234' + clean;
  }
  return `+${clean}`;
};

export function CallCenterClient({ pendingOrders }: { pendingOrders: any[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredOrders = pendingOrders.filter(order => {
    const customer = order.customers || {};
    const fullName = `${customer.first_name || ''} ${customer.last_name || ''}`.toLowerCase();
    const phone = (customer.phone || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    return fullName.includes(query) || phone.includes(query) || order.id.toLowerCase().includes(query);
  });

  const handleConfirm = (id: string) => {
    startTransition(async () => {
      try {
        const result = await confirmOrder(id);
        const hubMsg = result.hubAssigned && result.hubName
          ? `Assigned to: ${result.hubName}${result.customerState ? ` (${result.customerState})` : ''}.`
          : result.hubAssigned === false
            ? "⚠️ No hub found for this delivery state. Please check Logistics Partners."
            : "";
        setAlertState({ 
          isOpen: true, 
          title: "Order Confirmed!", 
          message: `Order confirmed and moved to dispatch. ${hubMsg}`, 
          type: result.hubAssigned ? 'success' : 'error' 
        });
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
    
    const cleanWhatsApp = formattedWhatsapp.replace('+', '');
    
    const itemsText = (order.order_items || []).map((item: any) => `${item.product_name}-${item.quantity}`).join('\n');
    const totalAmount = `₦${(order.total_amount || 0).toLocaleString()}`;
    const address = order.shipping_address || 'Address not specified';
    const state = order.customers?.state ? `+${order.customers.state}` : '';
    const date = new Date().toLocaleDateString();

    const message = encodeURIComponent(
      `${date}\n` +
      `${customerName}\n` +
      `${formattedPhone}, ${formattedWhatsapp}\n` +
      `${address} ${state}\n` +
      `${itemsText}\n` +
      `${totalAmount}(Payment on Delivery)\n` +
      `Special Message`
    );
    window.open(`https://wa.me/${cleanWhatsApp}?text=${message}`, '_blank');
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

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">
            📞 Call Center Agent Workspace
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Priority lead confirmation queue for newly submitted orders.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20 px-3 py-1.5 text-sm font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4" /> {pendingOrders.length} Pending Confirmation
          </Badge>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input 
          placeholder="Search leads by customer name, phone, or order ID..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10"
        />
      </div>

      {/* Queue Grid */}
      {filteredOrders.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 shadow-xl">
          <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4 opacity-80" />
          <h3 className="text-2xl font-bold text-slate-800 dark:text-white">All Clear!</h3>
          <p className="text-slate-500 mt-2">No pending leads matching your search criteria.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredOrders.map((order) => {
            const customer = order.customers || {};
            const name = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || 'Valued Customer';
            const rawPhone = customer.phone || customer.whatsapp || 'No phone provided';
            const formattedPhone = rawPhone !== 'No phone provided' ? formatPhoneWithCountryCode(rawPhone) : rawPhone;
            const formattedWhatsapp = customer.whatsapp ? formatPhoneWithCountryCode(customer.whatsapp) : formattedPhone;
            const items = order.order_items || [];

            return (
              <Card key={order.id} className="overflow-hidden border-slate-200 dark:border-white/10 shadow-lg hover:shadow-xl transition-all duration-300 bg-white dark:bg-slate-900 flex flex-col justify-between">
                <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-white/5 pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">{name}</CardTitle>
                      <CardDescription className="text-slate-500 text-xs font-mono mt-0.5">
                        Order #{order.id.slice(0, 8)}
                      </CardDescription>
                    </div>
                    <Badge className={
                      order.status === 'SCHEDULED' 
                      ? "bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 text-[10px] font-bold uppercase"
                      : "bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[10px] font-bold uppercase"
                    }>
                      {order.status === 'SCHEDULED' ? 'SCHEDULED' : 'NEW LEAD'}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="pt-4 space-y-4 flex-1">
                  {/* Contact Info */}
                  <div className="space-y-2">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-base">{formattedPhone}</span>
                        <a 
                          href={`tel:${formattedPhone}`}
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
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-800/50 hover:bg-emerald-100 transition-colors"
                        >
                          <Phone className="h-3.5 w-3.5" /> WA Call
                        </a>
                      </div>
                    </div>

                    {/* Delivery Address */}
                    <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block">Delivery Address:</span>
                        {order.shipping_address || 'Address not specified'}
                      </div>
                    </div>

                    {/* Order Items */}
                    {items.length > 0 && (
                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 text-xs">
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

                    {/* Total Amount */}
                    <div className="flex justify-between items-center bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
                      <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Total COD Amount:</span>
                      <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                        ₦{(order.total_amount || 0).toLocaleString()}
                      </span>
                    </div>

                    {/* Schedule Info */}
                    {order.status === 'SCHEDULED' && order.scheduled_date && (
                      <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-100 dark:border-blue-900/30 text-xs">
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
                  <div className="space-y-2 pt-2">
                    <Button 
                      variant="outline"
                      className="w-full text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-900/50 dark:text-emerald-400"
                      onClick={() => openWhatsApp(order, name, phone)}
                    >
                      <MessageSquare className="mr-2 h-4 w-4 text-emerald-500" /> Share Details via WhatsApp
                    </Button>

                    <div className="grid grid-cols-3 gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-900/50 dark:text-rose-400 text-xs px-0"
                        onClick={() => setCancelModalState({ isOpen: true, orderId: order.id, reason: '' })}
                        disabled={isPending}
                      >
                        <XCircle className="mr-1 h-3.5 w-3.5" /> Cancel
                      </Button>
                      <Button 
                        variant="outline"
                        size="sm"
                        className="border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-900/50 dark:text-blue-400 text-xs px-0"
                        onClick={() => setScheduleModalState({ isOpen: true, orderId: order.id, date: '', comment: '' })}
                        disabled={isPending}
                      >
                        <CalendarDays className="mr-1 h-3.5 w-3.5" /> Schedule
                      </Button>
                      <Button 
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 text-xs px-0"
                        onClick={() => handleConfirm(order.id)}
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
  );
}
