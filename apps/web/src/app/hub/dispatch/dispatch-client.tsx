"use client";

import { useState } from "react";
import { assignDriverToOrder } from "./actions";
import { Search, MapPin, Truck, Check, X, Clock, User, ArrowRight, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

type Order = {
  id: string;
  total_amount: number;
  status: string;
  shipping_address: string;
  customers: {
    first_name: string;
    last_name: string;
    phone: string;
  } | null;
  order_items: {
    product_name: string;
    quantity: number;
  }[];
};

type Driver = {
  id: string;
  full_name: string;
};

export function DispatchClient({ orders, drivers }: { orders: Order[], drivers: Driver[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);

  const filteredOrders = orders.filter((order) => {
    const searchString = `${order.id} ${order.customers?.first_name} ${order.customers?.last_name} ${order.shipping_address}`.toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  });

  const handleAssign = async () => {
    if (!selectedOrder || !selectedDriverId) return;
    
    setIsAssigning(true);
    const result = await assignDriverToOrder(selectedOrder.id, selectedDriverId);
    setIsAssigning(false);

    if (result.success) {
      setSelectedOrder(null);
      setSelectedDriverId("");
    } else {
      alert("Failed to assign driver. Please try again.");
    }
  };

  const handlePrintManifest = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-manifest, #printable-manifest * {
            visibility: visible;
          }
          #printable-manifest {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
            background: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Truck className="h-8 w-8 text-blue-500" />
            Local Dispatch
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Assign orders to delivery drivers and manage run sheets.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search orders..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white"
            />
          </div>
          <Button onClick={handlePrintManifest} variant="outline" className="bg-white/60 dark:bg-slate-900/60 font-semibold border-slate-200 dark:border-white/10 shrink-0">
            <Printer className="h-4 w-4 mr-2" /> Print Manifest
          </Button>
        </div>
      </div>

      <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-200 dark:border-white/10 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-800/50">
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Order Details</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer & Address</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Items</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    No pending orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors group">
                    <td className="p-4">
                      <div className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">
                        {order.id.slice(0, 8).toUpperCase()}
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold uppercase tracking-wider border border-amber-500/20">
                        <Clock className="h-3 w-3" />
                        {order.status}
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {order.customers?.first_name} {order.customers?.last_name}
                      </p>
                      <div className="flex items-start gap-1 text-sm text-slate-500 mt-1 max-w-[250px]">
                        <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                        <span className="truncate">{order.shipping_address || "No address"}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-slate-600 dark:text-slate-300">
                        {order.order_items.map(item => (
                          <div key={item.product_name} className="truncate max-w-[200px]">
                            {item.quantity}x {item.product_name}
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-blue-500/20 hover:shadow-blue-500/40"
                      >
                        Assign Driver
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Glassmorphism Dispatch Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-lg bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl p-6 rounded-3xl border border-white/40 dark:border-white/10 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Truck className="h-5 w-5 text-blue-500" />
                Dispatch Order
              </h3>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="h-8 w-8 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-6 p-4 rounded-2xl bg-slate-50/50 dark:bg-black/20 border border-slate-200 dark:border-white/5">
              <p className="text-sm font-semibold text-slate-500 mb-1">Order ID</p>
              <p className="font-mono text-slate-900 dark:text-white font-bold">{selectedOrder.id}</p>
              
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/5">
                <p className="text-sm font-semibold text-slate-500 mb-1">Delivery Address</p>
                <div className="flex gap-2 text-slate-700 dark:text-slate-300">
                  <MapPin className="h-5 w-5 shrink-0 text-blue-500" />
                  <p>{selectedOrder.shipping_address || "No address provided"}</p>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Select Delivery Driver
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
                <select
                  value={selectedDriverId}
                  onChange={(e) => setSelectedDriverId(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-slate-900 dark:text-white appearance-none cursor-pointer"
                >
                  <option value="" disabled>-- Choose a driver --</option>
                  {drivers.map(driver => (
                    <option key={driver.id} value={driver.id} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                      {driver.full_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-2.5 rounded-xl font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleAssign}
                disabled={!selectedDriverId || isAssigning}
                className="px-5 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isAssigning ? (
                  <>
                    <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Assigning...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Confirm Dispatch
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Printable Dispatch Manifest / Run Sheet */}
      <div id="printable-manifest" className="hidden">
        <div style={{ borderBottom: '2px solid black', paddingBottom: '12px', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>DAILY DRIVER DISPATCH MANIFEST / RUN SHEET</h2>
          <p style={{ fontSize: '12px' }}>Date: {new Date().toLocaleDateString()} | Printed at: {new Date().toLocaleTimeString()}</p>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid black', textAlign: 'left' }}>
              <th style={{ padding: '6px' }}>Order ID</th>
              <th style={{ padding: '6px' }}>Customer Name</th>
              <th style={{ padding: '6px' }}>Phone</th>
              <th style={{ padding: '6px' }}>Delivery Address</th>
              <th style={{ padding: '6px', textAlign: 'right' }}>COD Amount</th>
              <th style={{ padding: '6px', textAlign: 'center' }}>Signature</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} style={{ borderBottom: '1px solid #ccc' }}>
                <td style={{ padding: '6px', fontFamily: 'monospace', fontWeight: 'bold' }}>#{o.id.slice(0, 8).toUpperCase()}</td>
                <td style={{ padding: '6px' }}>{o.customers?.first_name} {o.customers?.last_name}</td>
                <td style={{ padding: '6px' }}>{o.customers?.phone}</td>
                <td style={{ padding: '6px' }}>{o.shipping_address}</td>
                <td style={{ padding: '6px', textAlign: 'right', fontWeight: 'bold' }}>₦{(o.total_amount || 0).toLocaleString()}</td>
                <td style={{ padding: '6px', textAlign: 'center' }}>___________________</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ marginTop: '24px', paddingTop: '12px', borderTop: '1px solid black', fontSize: '12px', display: 'flex', justifyContent: 'space-between' }}>
          <span>Total Packages: <strong>{orders.length}</strong></span>
          <span>Total COD to Collect: <strong>₦{orders.reduce((sum, o) => sum + (o.total_amount || 0), 0).toLocaleString()}</strong></span>
        </div>
      </div>
    </div>
  );
}
