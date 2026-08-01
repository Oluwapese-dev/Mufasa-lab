"use client";

import { Printer, X, Package, MapPin, Phone, Building2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function WaybillModal({ order, hubName, onClose }: { order: any; hubName?: string; onClose: () => void }) {
  const customer = order.customers || {};
  const customerName = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || 'Valued Customer';
  const phone = customer.phone || 'No phone provided';
  const items = order.order_items || [];
  const orderShortId = (order.id || '').slice(0, 8).toUpperCase();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-waybill, #printable-waybill * {
            visibility: visible;
          }
          #printable-waybill {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
            background: white !important;
            color: black !important;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 overflow-hidden my-8 animate-in zoom-in-95">
        {/* Modal Header */}
        <div className="p-4 bg-slate-900 text-white flex justify-between items-center no-print">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Package className="h-4 w-4 text-blue-400" />
            Official Package Waybill Label
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold">
              <Printer className="h-4 w-4 mr-1.5" /> Print Waybill
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose} className="text-slate-400 hover:text-white">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Printable Waybill Label Document */}
        <div id="printable-waybill" className="p-6 md:p-8 space-y-6 bg-white text-slate-900">
          {/* Company Branding & Barcode */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">MUFASA LAB</h1>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">EXPRESS REGIONAL LOGISTICS</p>
              <p className="text-xs text-slate-600 mt-1 flex items-center gap-1">
                <Building2 className="h-3 w-3" /> Hub: <strong>{hubName || 'Regional Hub'}</strong>
              </p>
            </div>

            <div className="text-right">
              {/* Simulated Barcode */}
              <div className="inline-block p-2 bg-slate-100 rounded border border-slate-300 text-center font-mono">
                <div className="tracking-[6px] text-lg font-black font-mono text-slate-900 select-none">
                  ||||| | |||| ||| |||||
                </div>
                <div className="text-[10px] font-bold tracking-widest text-slate-700 mt-0.5">
                  *{orderShortId}*
                </div>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Date: {new Date(order.created_at || Date.now()).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Customer & Delivery Information Grid */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
            <div className="space-y-1">
              <span className="font-bold text-slate-500 uppercase tracking-wider block text-[10px]">RECIPIENT / CUSTOMER</span>
              <p className="font-bold text-sm text-slate-900">{customerName}</p>
              <p className="font-mono text-slate-700 flex items-center gap-1">
                <Phone className="h-3 w-3 text-slate-400" /> {phone}
              </p>
            </div>

            <div className="space-y-1">
              <span className="font-bold text-slate-500 uppercase tracking-wider block text-[10px]">DELIVERY DESTINATION</span>
              <p className="text-slate-800 leading-relaxed font-medium flex items-start gap-1">
                <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                {order.shipping_address || 'Address not specified'}
              </p>
              {customer.state && (
                <span className="inline-block bg-slate-200 text-slate-800 px-2 py-0.5 rounded font-bold text-[10px] uppercase">
                  STATE: {customer.state}
                </span>
              )}
            </div>
          </div>

          {/* Order Items Table */}
          <div>
            <span className="font-bold text-slate-500 uppercase tracking-wider block text-[10px] mb-2">MANIFEST ITEMS</span>
            <table className="w-full text-xs text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 uppercase font-bold text-[10px]">
                  <th className="p-2 border-r border-slate-200">#</th>
                  <th className="p-2 border-r border-slate-200">Product Name</th>
                  <th className="p-2 border-r border-slate-200 text-center">Qty</th>
                  <th className="p-2 text-right">Price</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr><td colSpan={4} className="p-2 text-center text-slate-400 italic">No items</td></tr>
                ) : (
                  items.map((item: any, i: number) => (
                    <tr key={i} className="border-b border-slate-200">
                      <td className="p-2 border-r border-slate-200 font-mono text-[10px] text-center">{i + 1}</td>
                      <td className="p-2 border-r border-slate-200 font-semibold">{item.product_name}</td>
                      <td className="p-2 border-r border-slate-200 text-center font-bold">{item.quantity}</td>
                      <td className="p-2 text-right font-mono">₦{(item.price || 0).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Prominent COD Cash Collection Box */}
          <div className="border-2 border-dashed border-emerald-600 bg-emerald-50 p-4 rounded-xl flex justify-between items-center">
            <div>
              <span className="font-extrabold text-emerald-800 uppercase tracking-wider block text-xs flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> CASH ON DELIVERY (COD) COLLECTION
              </span>
              <p className="text-[11px] text-emerald-700 mt-0.5">Collect exact cash from recipient upon delivery.</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-emerald-700 font-mono">
                ₦{(order.total_amount || 0).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Signatures & Driver Acknowledgement */}
          <div className="grid grid-cols-2 gap-8 pt-6 border-t border-slate-200 text-[11px]">
            <div className="space-y-6">
              <p className="text-slate-500 font-medium">Driver Signature / Handover</p>
              <div className="border-b border-slate-400 w-full h-4" />
              <p className="text-slate-400 text-[10px]">Name: ______________________</p>
            </div>
            <div className="space-y-6">
              <p className="text-slate-500 font-medium">Customer Proof of Acceptance</p>
              <div className="border-b border-slate-400 w-full h-4" />
              <p className="text-slate-400 text-[10px]">Date: ____ / ____ / ________</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
