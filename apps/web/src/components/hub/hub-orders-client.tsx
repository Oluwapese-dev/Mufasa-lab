"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, Filter, Package, MapPin, CheckCircle, 
  Clock, Loader2, Truck, Archive, RotateCcw, XCircle, Printer, FileText
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { updateHubOrderStatus } from "@/app/hub/orders/actions";
import { WaybillModal } from "@/components/hub/waybill-modal";
import { Textarea } from "@/components/ui/textarea";

export function HubOrdersClient({ initialOrders }: { initialOrders: any[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [waybillOrder, setWaybillOrder] = useState<any | null>(null);
  const [alertState, setAlertState] = useState<{ isOpen: boolean; title: string; message: string; type: 'success' | 'error' }>({ isOpen: false, title: '', message: '', type: 'success' });

  // POD & NDR modal states
  const [podModalState, setPodModalState] = useState<{ isOpen: boolean; orderId: string; notes: string }>({ isOpen: false, orderId: '', notes: '' });
  const [ndrModalState, setNdrModalState] = useState<{ isOpen: boolean; orderId: string; reason: string }>({ isOpen: false, orderId: '', reason: '' });

  const filteredOrders = initialOrders.filter((order) => {
    const term = searchTerm.toLowerCase();
    const customer = order.customers || {};
    const name = `${customer.first_name || ''} ${customer.last_name || ''}`.toLowerCase();
    const id = (order.id || "").toLowerCase();
    return name.includes(term) || id.includes(term);
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'NEW':       return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">New</Badge>;
      case 'CONFIRMED': return <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20">Confirmed</Badge>;
      case 'PACKED':    return <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20">Packed ✓</Badge>;
      case 'ASSIGNED':  return <Badge className="bg-indigo-500/10 text-indigo-500 border-indigo-500/20">Assigned to Driver</Badge>;
      case 'IN_TRANSIT':return <Badge className="bg-sky-500/10 text-sky-600 border-sky-500/20">In Transit 🚚</Badge>;
      case 'DELIVERED': return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Delivered ✅</Badge>;
      case 'RETURNED':  return <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">Returned</Badge>;
      case 'CANCELLED': return <Badge className="bg-slate-500/10 text-slate-500 border-slate-500/20">Cancelled</Badge>;
      default:          return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleStatusUpdate = (orderId: string, newStatus: string, extraData?: { podNotes?: string; ndrReason?: string }) => {
    setLoadingId(orderId);
    startTransition(async () => {
      try {
        const result = await updateHubOrderStatus(orderId, newStatus, extraData);
        if (result.success) {
          setAlertState({ isOpen: true, title: "Updated!", message: `Order status updated to ${newStatus.replace(/_/g, ' ')}.`, type: 'success' });
          setPodModalState({ isOpen: false, orderId: '', notes: '' });
          setNdrModalState({ isOpen: false, orderId: '', reason: '' });
          router.refresh();
        } else {
          setAlertState({ isOpen: true, title: "Error", message: result.error || "Failed to update status.", type: 'error' });
        }
      } catch (err: any) {
        setAlertState({ isOpen: true, title: "Error", message: err.message || "An unexpected error occurred.", type: 'error' });
      } finally {
        setLoadingId(null);
      }
    });
  };

  const getActionButtons = (order: any) => {
    const isLoading = loadingId === order.id || isPending;
    switch (order.status) {
      case 'CONFIRMED':
        return (
          <Button 
            className="w-full bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-500/20"
            onClick={() => handleStatusUpdate(order.id, 'PACKED')}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Archive className="h-4 w-4 mr-2" />}
            Mark as Packed
          </Button>
        );
      case 'PACKED':
      case 'ASSIGNED':
        return (
          <Button
            className="w-full bg-sky-600 hover:bg-sky-700 text-white shadow-md shadow-sky-500/20"
            onClick={() => handleStatusUpdate(order.id, 'IN_TRANSIT')}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Truck className="h-4 w-4 mr-2" />}
            Mark In Transit
          </Button>
        );
      case 'IN_TRANSIT':
        return (
          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20"
            onClick={() => setPodModalState({ isOpen: true, orderId: order.id, notes: '' })}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
            Mark Delivered (POD)
          </Button>
        );
      case 'DELIVERED':
        return (
          <Button variant="outline" className="w-full border-rose-200 text-rose-500 hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-950/30"
            onClick={() => setNdrModalState({ isOpen: true, orderId: order.id, reason: '' })}
            disabled={isLoading}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Report Return / Non-Delivery
          </Button>
        );
      default:
        return (
          <Button variant="outline" className="w-full" disabled>
            No actions available
          </Button>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Waybill Printable Modal */}
      {waybillOrder && (
        <WaybillModal order={waybillOrder} onClose={() => setWaybillOrder(null)} />
      )}

      {/* POD Delivery Confirmation Modal */}
      {podModalState.isOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-white dark:bg-slate-900 border border-emerald-500/30 shadow-2xl animate-in zoom-in-95">
            <CardHeader className="border-b border-slate-100 dark:border-white/5">
              <CardTitle className="text-lg text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                <CheckCircle className="h-5 w-5" /> Proof of Delivery (POD)
              </CardTitle>
              <CardDescription>Confirm COD cash collection and delivery details.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
                <span>COD Cash Received & Verified</span>
                <span className="font-bold text-sm">✓ YES</span>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Delivery Notes / Recipient Name (Optional)
                </label>
                <Textarea 
                  placeholder="e.g. Received by customer's assistant, paid exact cash."
                  value={podModalState.notes}
                  onChange={(e) => setPodModalState(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setPodModalState({ isOpen: false, orderId: '', notes: '' })}>
                  Cancel
                </Button>
                <Button 
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={() => handleStatusUpdate(podModalState.orderId, 'DELIVERED', { podNotes: podModalState.notes })}
                  disabled={isPending}
                >
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : "Confirm Delivery & COD"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* NDR Non-Delivery / Return Modal */}
      {ndrModalState.isOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-white dark:bg-slate-900 border border-rose-500/30 shadow-2xl animate-in zoom-in-95">
            <CardHeader className="border-b border-slate-100 dark:border-white/5">
              <CardTitle className="text-lg text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <XCircle className="h-5 w-5" /> Non-Delivery Report (NDR)
              </CardTitle>
              <CardDescription>Log the reason for return or failed delivery.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Reason for Return / Non-Delivery
                </label>
                <select
                  className="w-full p-2.5 bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-white/10 rounded-xl text-sm mb-3 focus:outline-none text-slate-900 dark:text-white"
                  value={ndrModalState.reason}
                  onChange={(e) => setNdrModalState(prev => ({ ...prev, reason: e.target.value }))}
                >
                  <option value="" disabled>-- Select Reason --</option>
                  <option value="Customer Unreachable">Customer Unreachable</option>
                  <option value="Customer Refused COD">Customer Refused COD Payment</option>
                  <option value="Wrong Address">Wrong / Incomplete Address</option>
                  <option value="Rescheduled by Customer">Rescheduled by Customer</option>
                  <option value="Damaged Package">Package Damaged in Transit</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setNdrModalState({ isOpen: false, orderId: '', reason: '' })}>
                  Cancel
                </Button>
                <Button 
                  variant="destructive"
                  onClick={() => handleStatusUpdate(ndrModalState.orderId, 'RETURNED', { ndrReason: ndrModalState.reason || 'Returned' })}
                  disabled={isPending || !ndrModalState.reason}
                >
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : "Confirm Return"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Alert Modal */}
      {alertState.isOpen && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-sm bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl p-6 rounded-3xl border shadow-2xl text-center animate-in zoom-in-95 ${alertState.type === 'error' ? 'border-rose-500/20' : 'border-emerald-500/20'}`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${alertState.type === 'error' ? 'bg-rose-500/10' : 'bg-emerald-500/10'}`}>
              {alertState.type === 'error' 
                ? <XCircle className="w-6 h-6 text-rose-500" />
                : <CheckCircle className="w-6 h-6 text-emerald-500" />
              }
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
        </div>
      )}

      {/* Search & Filter */}
      <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search assigned orders..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 bg-white/50 dark:bg-black/20 border-slate-200 dark:border-white/10"
          />
        </div>
        <Button variant="outline" className="shrink-0 bg-white/50 dark:bg-black/20">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

      {/* Status Legend */}
      <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400 items-center">
        <span className="font-semibold uppercase tracking-wide">Flow:</span>
        <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 font-mono">CONFIRMED</Badge>
        <span>→</span>
        <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20 font-mono">PACKED</Badge>
        <span>→</span>
        <Badge className="bg-indigo-500/10 text-indigo-500 border-indigo-500/20 font-mono">ASSIGNED</Badge>
        <span>→</span>
        <Badge className="bg-sky-500/10 text-sky-600 border-sky-500/20 font-mono">IN TRANSIT</Badge>
        <span>→</span>
        <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 font-mono">DELIVERED</Badge>
      </div>

      {/* Order Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredOrders.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-500 bg-white/40 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-300 dark:border-white/10">
            <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">No orders assigned yet.</p>
            <p className="text-sm mt-1">Orders confirmed by the call center will appear here.</p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const customer = order.customers || {};
            const name = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || 'Unknown Customer';
            const phone = customer.phone || 'No phone';
            
            return (
              <Card key={order.id} className="overflow-hidden border-slate-200 dark:border-white/10 shadow-md bg-white/60 dark:bg-slate-900/60 flex flex-col justify-between hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-white/5 pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {name}
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-7 w-7 p-0 text-slate-400 hover:text-blue-500" 
                          title="Print Waybill"
                          onClick={() => setWaybillOrder(order)}
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                      </CardTitle>
                      <CardDescription className="text-slate-500 text-xs font-mono mt-0.5">
                        #{order.id.slice(0, 8)} • {new Date(order.created_at).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-3 flex-1">
                  {/* Delivery Address */}
                  <div className="p-3 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 border border-slate-100 dark:border-white/5 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-start gap-2 mb-1.5">
                      <MapPin className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-0.5">Delivery Address</span>
                        {order.shipping_address || 'Address not specified'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{phone}</span>
                    </div>
                  </div>

                  {/* Items & COD Total */}
                  {order.order_items && order.order_items.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Items</p>
                      {order.order_items.map((item: any, i: number) => (
                        <div key={i} className="flex justify-between text-sm bg-white/40 dark:bg-black/20 px-3 py-2 rounded border border-slate-100 dark:border-white/5">
                          <span className="text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1.5">
                            <Package className="h-3.5 w-3.5 text-slate-400" />
                            {item.quantity}× {item.product_name}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* COD Cash Amount */}
                  <div className="flex justify-between items-center bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20 text-xs">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">COD Amount to Collect:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono text-sm">
                      ₦{(order.total_amount || 0).toLocaleString()}
                    </span>
                  </div>

                  {/* POD / NDR details if present */}
                  {order.pod_notes && (
                    <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 rounded text-xs text-emerald-700 dark:text-emerald-300">
                      <strong>POD Note:</strong> {order.pod_notes}
                    </div>
                  )}
                  {order.ndr_reason && (
                    <div className="p-2 bg-rose-50 dark:bg-rose-950/40 rounded text-xs text-rose-700 dark:text-rose-300">
                      <strong>NDR Return Reason:</strong> {order.ndr_reason}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="pt-2">
                    {getActionButtons(order)}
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

  const filteredOrders = initialOrders.filter((order) => {
    const term = searchTerm.toLowerCase();
    const customer = order.customers || {};
    const name = `${customer.first_name || ''} ${customer.last_name || ''}`.toLowerCase();
    const id = (order.id || "").toLowerCase();
    return name.includes(term) || id.includes(term);
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'NEW':       return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">New</Badge>;
      case 'CONFIRMED': return <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20">Confirmed</Badge>;
      case 'PACKED':    return <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20">Packed ✓</Badge>;
      case 'ASSIGNED':  return <Badge className="bg-indigo-500/10 text-indigo-500 border-indigo-500/20">Assigned to Driver</Badge>;
      case 'IN_TRANSIT':return <Badge className="bg-sky-500/10 text-sky-600 border-sky-500/20">In Transit 🚚</Badge>;
      case 'DELIVERED': return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Delivered ✅</Badge>;
      case 'RETURNED':  return <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20">Returned</Badge>;
      case 'CANCELLED': return <Badge className="bg-slate-500/10 text-slate-500 border-slate-500/20">Cancelled</Badge>;
      default:          return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleStatusUpdate = (orderId: string, newStatus: string) => {
    setLoadingId(orderId);
    startTransition(async () => {
      try {
        const result = await updateHubOrderStatus(orderId, newStatus);
        if (result.success) {
          setAlertState({ isOpen: true, title: "Updated!", message: `Order status updated to ${newStatus.replace(/_/g, ' ')}.`, type: 'success' });
          router.refresh();
        } else {
          setAlertState({ isOpen: true, title: "Error", message: result.error || "Failed to update status.", type: 'error' });
        }
      } catch (err: any) {
        setAlertState({ isOpen: true, title: "Error", message: err.message || "An unexpected error occurred.", type: 'error' });
      } finally {
        setLoadingId(null);
      }
    });
  };

  const getActionButtons = (order: any) => {
    const isLoading = loadingId === order.id || isPending;
    switch (order.status) {
      case 'CONFIRMED':
        return (
          <Button 
            className="w-full bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-500/20"
            onClick={() => handleStatusUpdate(order.id, 'PACKED')}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Archive className="h-4 w-4 mr-2" />}
            Mark as Packed
          </Button>
        );
      case 'PACKED':
        return (
          <Button
            className="w-full bg-sky-600 hover:bg-sky-700 text-white shadow-md shadow-sky-500/20"
            onClick={() => handleStatusUpdate(order.id, 'IN_TRANSIT')}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Truck className="h-4 w-4 mr-2" />}
            Mark In Transit
          </Button>
        );
      case 'ASSIGNED':
        return (
          <Button
            className="w-full bg-sky-600 hover:bg-sky-700 text-white shadow-md shadow-sky-500/20"
            onClick={() => handleStatusUpdate(order.id, 'IN_TRANSIT')}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Truck className="h-4 w-4 mr-2" />}
            Mark In Transit
          </Button>
        );
      case 'IN_TRANSIT':
        return (
          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20"
            onClick={() => handleStatusUpdate(order.id, 'DELIVERED')}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
            Mark Delivered
          </Button>
        );
      case 'DELIVERED':
        return (
          <Button variant="outline" className="w-full border-rose-200 text-rose-500 hover:bg-rose-50 dark:border-rose-900/50 dark:hover:bg-rose-950/30"
            onClick={() => handleStatusUpdate(order.id, 'RETURNED')}
            disabled={isLoading}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Report Return
          </Button>
        );
      default:
        return (
          <Button variant="outline" className="w-full" disabled>
            No actions available
          </Button>
        );
    }
  };
