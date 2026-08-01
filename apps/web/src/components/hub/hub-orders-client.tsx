"use client";

import { useState } from "react";
import { 
  Search, Filter, Package, MapPin, CheckCircle, 
  Clock, CalendarDays, Loader2, ArrowRight, Truck
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function HubOrdersClient({ initialOrders }: { initialOrders: any[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [searchTerm, setSearchTerm] = useState("");
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const filteredOrders = orders.filter((order) => {
    const term = searchTerm.toLowerCase();
    const customer = order.customers || {};
    const name = `${customer.first_name || ''} ${customer.last_name || ''}`.toLowerCase();
    const id = (order.id || "").toLowerCase();
    return name.includes(term) || id.includes(term);
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'NEW': return <Badge className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20">New</Badge>;
      case 'CONFIRMED': return <Badge className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20">Confirmed</Badge>;
      case 'PACKED': return <Badge className="bg-purple-500/10 text-purple-500 hover:bg-purple-500/20">Packed</Badge>;
      case 'ASSIGNED': return <Badge className="bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20">Assigned</Badge>;
      case 'IN_TRANSIT': return <Badge className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20">In Transit</Badge>;
      case 'DELIVERED': return <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20">Delivered</Badge>;
      case 'RETURNED': return <Badge className="bg-rose-500/10 text-rose-500 hover:bg-rose-500/20">Returned</Badge>;
      case 'CANCELLED': return <Badge className="bg-slate-500/10 text-slate-500 hover:bg-slate-500/20">Cancelled</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setIsUpdating(orderId);
    try {
      // In a real app, call a server action here to update the DB
      // await updateHubOrderStatus(orderId, newStatus);
      
      // Optimistic update
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(null);
    }
  };

  return (
    <div className="space-y-6">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredOrders.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500 bg-white/40 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-300 dark:border-white/10">
            No orders assigned yet.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const customer = order.customers || {};
            const name = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || 'Unknown Customer';
            const phone = customer.phone || 'No phone';
            
            return (
              <Card key={order.id} className="overflow-hidden border-slate-200 dark:border-white/10 shadow-md bg-white/60 dark:bg-slate-900/60 flex flex-col justify-between">
                <CardHeader className="bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-white/5 pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">{name}</CardTitle>
                      <CardDescription className="text-slate-500 text-xs font-mono mt-0.5">
                        {order.id.slice(0, 8)} • {new Date(order.created_at).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-4 flex-1">
                  <div className="p-3 rounded-lg bg-slate-50/50 dark:bg-slate-950/50 border border-slate-100 dark:border-white/5 text-xs text-slate-600 dark:text-slate-400">
                    <div className="flex items-start gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block">Delivery Address:</span>
                        {order.shipping_address || 'Address not specified'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block">Phone:</span>
                      {phone}
                    </div>
                  </div>

                  {order.order_items && order.order_items.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Items</p>
                      {order.order_items.map((item: any, i: number) => (
                        <div key={i} className="flex justify-between text-sm bg-white/40 dark:bg-black/20 px-3 py-2 rounded border border-slate-100 dark:border-white/5">
                          <span className="text-slate-700 dark:text-slate-300 font-medium">{item.quantity}x {item.product_name}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {order.status === 'ASSIGNED' || order.status === 'CONFIRMED' ? (
                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20"
                      onClick={() => handleUpdateStatus(order.id, 'IN_TRANSIT')}
                      disabled={isUpdating === order.id}
                    >
                      {isUpdating === order.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Truck className="h-4 w-4 mr-2" />}
                      Dispatch (In Transit)
                    </Button>
                  ) : order.status === 'IN_TRANSIT' ? (
                    <Button 
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20"
                      onClick={() => handleUpdateStatus(order.id, 'DELIVERED')}
                      disabled={isUpdating === order.id}
                    >
                      {isUpdating === order.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                      Mark Delivered
                    </Button>
                  ) : (
                    <Button variant="outline" className="w-full bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-white/10" disabled>
                      No actions available
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
