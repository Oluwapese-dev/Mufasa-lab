'use client';

import { useState, useTransition } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Loader2, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { updateOrderStatus, deleteOrder } from '@/app/(dashboard)/orders/actions';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { Trash2 } from 'lucide-react';
import { useCountry } from "@/components/providers/country-provider";
import { formatCurrency, getCurrencySymbol } from "@/lib/utils";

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

export function OrderTableClient({ initialOrders }: { initialOrders: any[] }) {
  const router = useRouter();
  const { country } = useCountry();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<any | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredOrders = initialOrders.filter((order) => {
    const searchString = `${order.id} ${order.customers?.first_name} ${order.customers?.last_name}`.toLowerCase();
    const matchesSearch = searchString.includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "ALL" || order.status === statusFilter;
    
    let matchesDate = true;
    if (dateFrom || dateTo) {
      const orderDate = new Date(order.created_at).getTime();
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

  const handleDelete = async () => {
    if (!orderToDelete) return;
    setIsDeleting(true);
    try {
      await deleteOrder(orderToDelete.id);
      setOrderToDelete(null);
      setSelectedOrder(null);
      router.refresh();
    } catch (error) {
      console.error('Failed to delete order', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCSV = () => {
    const csvContent = [
      ["Order ID", "Customer Name", "Status", "Total Amount", "Date"],
      ...filteredOrders.map(o => [
        o.id,
        `${o.customers?.first_name || ''} ${o.customers?.last_name || ''}`,
        o.status,
        o.total_amount,
        new Date(o.created_at).toISOString()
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
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">Orders Management</h2>
        <div className="flex items-center gap-3">
          <Button onClick={handleExportCSV} className="bg-white/10 hover:bg-white/20 text-slate-900 dark:text-white border border-white/20 shadow-sm backdrop-blur-md transition-all">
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
              className="pl-8 glass-card backdrop-blur-3xl border-white/60 dark:border-white/10 focus-visible:ring-blue-500/50 transition-all" 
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
          <div className="glass-panel border-white/20 p-5 rounded-xl shadow-sm animate-in fade-in slide-in-from-top-2 border border-white/20">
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
                  className="w-full bg-white/40 dark:bg-black/20 p-2 text-sm rounded-md border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-900 dark:text-white"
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
                <label className="text-xs font-medium text-slate-500 dark:text-slate-400">Amount Range ({getCurrencySymbol(country)})</label>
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

      <div className="glass-panel overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-100/50 dark:bg-slate-800/30">
            <TableRow className="border-b border-white/20 hover:bg-transparent">
              <TableHead className="w-[100px] text-slate-600 dark:text-slate-300">Order ID</TableHead>
              <TableHead className="text-slate-600 dark:text-slate-300">Customer</TableHead>
              <TableHead className="text-slate-600 dark:text-slate-300">Assigned Hub</TableHead>
              <TableHead className="text-slate-600 dark:text-slate-300">Status</TableHead>
              <TableHead className="text-slate-600 dark:text-slate-300">Date</TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">Total Amount</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!filteredOrders || filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No orders found matching your search.
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order: any) => {
                const hubName = order.logistics_partners?.company_name;
                const customerName = `${order.customers?.first_name || ''} ${order.customers?.last_name || ''}`.trim() || "Customer";
                const customerState = order.customers?.state;

                return (
                  <TableRow 
                    key={order.id} 
                    className="group hover:bg-white/50 dark:hover:bg-slate-800/40 border-b border-slate-100 dark:border-white/5 transition-all cursor-pointer"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <TableCell className="font-medium text-slate-700 dark:text-slate-300 font-mono text-xs">
                      #{order.id.split('-')[0]}
                    </TableCell>
                    <TableCell className="text-slate-700 dark:text-slate-200 font-medium">
                      <div>{customerName}</div>
                      {customerState && <div className="text-[11px] text-slate-400">{customerState}</div>}
                    </TableCell>
                    <TableCell className="text-xs font-semibold">
                      {hubName ? (
                        <span className="text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-1 rounded-md border border-blue-500/20">
                          🏢 {hubName}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <select className="bg-transparent text-sm p-1 rounded-md border border-transparent hover:border-slate-300 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer font-medium text-slate-700 dark:text-slate-200 text-slate-900 dark:text-white"
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        disabled={isPending}
                      >
                        {STATUSES.map(s => (
                          <option key={s} value={s} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">{s.replace('_', ' ')}</option>
                        ))}
                      </select>
                      {isPending && <Loader2 className="inline h-3 w-3 ml-2 animate-spin text-muted-foreground" />}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(order.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right font-medium text-slate-700 dark:text-slate-300">
                      {formatCurrency(order.total_amount || 0, country)}
                    </TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 dark:text-blue-400">View</Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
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
                  {selectedOrder.customers?.phone && (
                    <p className="text-xs text-slate-500 font-mono">📞 {selectedOrder.customers.phone}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</h4>
                  <div className="pt-1">{getStatusBadge(selectedOrder.status)}</div>
                </div>

                {/* Regional Logistics Hub */}
                <div className="space-y-1 col-span-2 bg-blue-500/10 p-3 rounded-xl border border-blue-500/20">
                  <h4 className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Fulfillment Partner Hub</h4>
                  {selectedOrder.logistics_partners?.company_name ? (
                    <p className="font-bold text-sm text-slate-900 dark:text-white">
                      🏢 {selectedOrder.logistics_partners.company_name} 
                      {selectedOrder.logistics_partners.region && (
                        <span className="ml-2 font-normal text-xs text-blue-500 dark:text-blue-300">({selectedOrder.logistics_partners.region} Region)</span>
                      )}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No partner hub assigned yet.</p>
                  )}
                </div>

                <div className="space-y-2 col-span-2 mt-1">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Shipping Address & State</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 bg-white/40 dark:bg-black/20 p-4 rounded-xl border border-white/50 dark:border-white/10 shadow-inner">
                    {selectedOrder.shipping_address || "No shipping address provided."}
                    {selectedOrder.customers?.state && (
                      <span className="block mt-1 text-xs font-semibold text-purple-600 dark:text-purple-400">
                        State: {selectedOrder.customers.state}
                      </span>
                    )}
                  </p>
                </div>

                {/* Additional Details: Staff & Scheduling */}
                <div className="space-y-2 col-span-2 mt-2">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Additional Details</h4>
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-white/20">
                    <div>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">Assigned Call Rep</span>
                      <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                        {selectedOrder.call_reps?.name ? `👤 ${selectedOrder.call_reps.name}` : <span className="text-slate-400 italic">Unassigned</span>}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">Assigned Driver</span>
                      <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                        {selectedOrder.driver?.full_name ? `🚚 ${selectedOrder.driver.full_name}` : <span className="text-slate-400 italic">Unassigned</span>}
                      </span>
                    </div>
                    
                    {selectedOrder.scheduled_date && (
                      <div className="col-span-2 mt-2">
                        <span className="block text-xs text-slate-500 dark:text-slate-400">Scheduled Date</span>
                        <span className="font-semibold text-sm text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-1 rounded-md">
                          🗓️ {selectedOrder.scheduled_date}
                        </span>
                      </div>
                    )}

                    {selectedOrder.follow_up_comment && (
                      <div className="col-span-2 mt-2">
                        <span className="block text-xs text-slate-500 dark:text-slate-400">Follow-up / Notes</span>
                        <p className="text-sm text-slate-700 dark:text-slate-300 italic">"{selectedOrder.follow_up_comment}"</p>
                      </div>
                    )}
                    
                    {selectedOrder.cancel_reason && selectedOrder.status === 'CANCELLED' && (
                      <div className="col-span-2 mt-2 p-3 bg-red-500/10 border border-red-500/20 rounded-md">
                        <span className="block text-xs text-red-500 dark:text-red-400 font-bold mb-1">Cancellation Reason</span>
                        <p className="text-sm text-red-700 dark:text-red-300">{selectedOrder.cancel_reason}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="border-t border-white/20 pt-4 mt-2">
                <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Order Items</h4>
                <div className="space-y-3">
                  {selectedOrder.order_items && selectedOrder.order_items.length > 0 ? (
                    selectedOrder.order_items.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center bg-white/40 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-200 dark:border-white/5">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{item.product_name}</span>
                          <span className="text-sm text-slate-500 dark:text-slate-400">Qty: {item.quantity} × {formatCurrency(item.price || 0, country)}</span>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white">{formatCurrency((item.quantity * item.price) || 0, country)}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 italic">No items found for this order.</p>
                  )}
                </div>
              </div>
              
              <div className="border-t border-white/20 pt-6 mt-4">
                <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Financial Summary</h4>
                <div className="flex justify-between items-center bg-blue-500/5 dark:bg-blue-500/10 p-5 rounded-xl border border-blue-500/20 shadow-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Total Amount Paid</span>
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">{formatCurrency(selectedOrder.total_amount || 0, country)}</span>
                </div>
              </div>

              <div className="flex justify-end pt-4 gap-3 border-t border-white/20 mt-4">
                <Button variant="destructive" className="bg-red-500 hover:bg-red-600 shadow-md shadow-red-500/20" onClick={() => setOrderToDelete(selectedOrder)}>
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
          message={`Are you sure you want to delete order #${orderToDelete.id.split('-')[0]}? This action cannot be undone.`}
          confirmText={isDeleting ? "Deleting..." : "Delete"}
          isDestructive={true}
        />
      )}
    </div>
  );
}
