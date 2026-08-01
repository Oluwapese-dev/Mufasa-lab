'use client';

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock, Phone, ArrowUpRight, CheckCircle2, ShieldAlert } from "lucide-react";
import { updateOrderStatus } from "@/app/(dashboard)/orders/actions";

interface OverdueOrder {
  id: string;
  status: string;
  total_amount: number;
  updated_at: string;
  created_at: string;
  shipping_address: string;
  logistics_partners: {
    id: string;
    company_name: string;
    region: string;
    contact_phone: string;
  } | null;
  customers: {
    first_name: string;
    last_name: string;
    phone: string;
    state: string;
  } | null;
  order_items: {
    product_name: string;
    quantity: number;
  }[];
}

export function OverdueClient({
  initialOrders,
  thresholdHours
}: {
  initialOrders: OverdueOrder[];
  thresholdHours: number;
}) {
  const [orders, setOrders] = useState<OverdueOrder[]>(initialOrders);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const calculateHoursUnchanged = (updatedAtStr: string, createdAtStr: string) => {
    const updatedAt = new Date(updatedAtStr || createdAtStr);
    const diffMs = new Date().getTime() - updatedAt.getTime();
    return Math.floor(diffMs / (1000 * 60 * 60));
  };

  const handleStatusUpdate = (orderId: string, newStatus: string) => {
    startTransition(async () => {
      try {
        const res = await updateOrderStatus(orderId, newStatus);
        if (res.success) {
          setOrders(prev => prev.filter(o => o.id !== orderId));
          setFeedback({ type: 'success', text: `Order marked as ${newStatus} and cleared from overdue queue.` });
          setTimeout(() => setFeedback(null), 3000);
        }
      } catch (err: any) {
        setFeedback({ type: 'error', text: err.message || "Failed to update order status" });
        setTimeout(() => setFeedback(null), 3000);
      }
    });
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-panel border-rose-500/20 bg-rose-500/5 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider flex items-center justify-between">
              <span>Overdue Shipments</span>
              <AlertTriangle className="h-5 w-5 text-rose-500 animate-pulse" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-rose-700 dark:text-rose-400">
              {orders.length}
            </div>
            <p className="text-xs text-slate-500 mt-1">Stuck for over {thresholdHours} hours</p>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Configured Limit</span>
              <Clock className="h-5 w-5 text-slate-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-slate-700 dark:text-slate-300">
              {thresholdHours} Hrs
            </div>
            <p className="text-xs text-slate-500 mt-1">Admin Alert Threshold</p>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Fulfillment Statuses Affected</span>
              <ShieldAlert className="h-5 w-5 text-slate-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 space-y-1">
              <Badge variant="outline" className="mr-1">CONFIRMED</Badge>
              <Badge variant="outline" className="mr-1">PACKED</Badge>
              <Badge variant="outline" className="mr-1">IN_TRANSIT</Badge>
            </div>
            <p className="text-[10px] text-slate-500 mt-2">Exclude Delivered, Returned, Cancelled</p>
          </CardContent>
        </Card>
      </div>

      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between ${
          feedback.type === 'error' ? 'bg-rose-500/10 text-rose-600 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
        }`}>
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {feedback.text}
          </span>
        </div>
      )}

      {/* Main Table */}
      <Card className="glass-panel border-white/20 shadow-xl overflow-hidden">
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <div className="p-12 text-center text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500 mb-3" />
              <p className="font-bold text-lg">No Overdue Deliveries</p>
              <p className="text-xs mt-1 text-slate-400">All scheduled and transit orders are within the threshold limit.</p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-100/40 dark:bg-slate-900/40">
                <TableRow>
                  <TableHead className="font-bold text-xs">Order & Customer</TableHead>
                  <TableHead className="font-bold text-xs">Hub Partner</TableHead>
                  <TableHead className="font-bold text-xs">Current Status</TableHead>
                  <TableHead className="font-bold text-xs">Duration Unchanged</TableHead>
                  <TableHead className="font-bold text-xs">Customer Contact</TableHead>
                  <TableHead className="font-bold text-xs text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const hoursUnchanged = calculateHoursUnchanged(order.updated_at, order.created_at);
                  const isHighAlert = hoursUnchanged >= thresholdHours * 1.5;

                  return (
                    <TableRow key={order.id} className="hover:bg-white/5 border-b border-white/10">
                      <TableCell className="py-4">
                        <div className="font-mono font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>#{order.id.slice(0, 8).toUpperCase()}</span>
                          <span className="text-[10px] text-slate-400 font-normal">({order.order_items?.[0]?.product_name || 'N/A'})</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          {order.customers?.first_name} {order.customers?.last_name} &bull; {order.customers?.state}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[200px] mt-0.5" title={order.shipping_address}>
                          {order.shipping_address}
                        </div>
                      </TableCell>

                      <TableCell className="py-4">
                        <div className="font-semibold text-xs text-slate-700 dark:text-slate-300">
                          {order.logistics_partners?.company_name || "Unassigned"}
                        </div>
                        {order.logistics_partners && (
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Region: {order.logistics_partners.region}
                          </div>
                        )}
                      </TableCell>

                      <TableCell className="py-4">
                        <Badge className={`text-[10px] font-bold ${
                          order.status === 'IN_TRANSIT' ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20' : 'bg-blue-500/10 text-blue-600 border border-blue-500/20'
                        }`}>
                          {order.status}
                        </Badge>
                      </TableCell>

                      <TableCell className="py-4">
                        <div className="flex items-center gap-1.5">
                          <Clock className={`h-4 w-4 ${isHighAlert ? "text-rose-500 animate-pulse" : "text-slate-400"}`} />
                          <span className={`font-bold font-mono text-xs ${isHighAlert ? "text-rose-600 dark:text-rose-400" : "text-slate-700 dark:text-slate-300"}`}>
                            {hoursUnchanged} Hrs
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-400 mt-0.5">
                          Last change: {new Date(order.updated_at || order.created_at).toLocaleDateString()}
                        </p>
                      </TableCell>

                      <TableCell className="py-4">
                        {order.customers?.phone && (
                          <a
                            href={`tel:${order.customers.phone}`}
                            className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            <Phone className="h-3 w-3" />
                            {order.customers.phone}
                          </a>
                        )}
                      </TableCell>

                      <TableCell className="py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10"
                            onClick={() => handleStatusUpdate(order.id, 'DELIVERED')}
                            disabled={isPending}
                          >
                            Mark Delivered
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
                            onClick={() => handleStatusUpdate(order.id, 'RETURNED')}
                            disabled={isPending}
                          >
                            RTS / Return
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
