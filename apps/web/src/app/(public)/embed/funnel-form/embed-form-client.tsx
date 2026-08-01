'use client';

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, ShoppingBag } from "lucide-react";
import { submitLead } from '@/app/(public)/funnel/actions';

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", 
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT - Abuja", "Gombe", "Imo", 
  "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", 
  "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
];

export function EmbedFormClient({
  productId,
  productName,
  customPrice,
  customDiscount,
  discountType,
  redirectUrl
}: {
  productId: string;
  productName: string;
  customPrice: number;
  customDiscount: number;
  discountType: 'flat' | 'percent';
  redirectUrl?: string;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    state: "Lagos",
    quantity: 1,
  });

  // Calculate discount and total amount
  const subtotal = formData.quantity * customPrice;
  const computedDiscount = discountType === 'percent' 
    ? (subtotal * (customDiscount / 100)) 
    : customDiscount;

  const totalAmount = Math.max(0, subtotal - computedDiscount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        await submitLead({
          fullName: formData.fullName,
          phone: formData.phone,
          email: formData.email,
          address: formData.address,
          state: formData.state,
          quantity: formData.quantity,
          productId: productId,
          customPrice: customPrice,
          customDiscount: computedDiscount, // Save computed flat value to orders table
          totalAmount: totalAmount
        });

        if (redirectUrl) {
          try {
            // Attempt to redirect the top-level parent window
            if (window.top) {
              window.top.location.href = redirectUrl;
            } else {
              window.location.href = redirectUrl;
            }
          } catch (redirectErr) {
            // Fallback if blocked by cross-origin iframe security
            window.location.href = redirectUrl;
          }
        } else {
          setSubmitted(true);
        }
      } catch (err) {
        console.error("Failed to submit lead", err);
      }
    });
  };

  if (submitted) {
    return (
      <div className="py-8 text-center space-y-4 font-sans">
        <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">Order Received!</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Thank you, <span className="font-semibold text-slate-700 dark:text-white">{formData.fullName}</span>! Our team will call <span className="text-blue-500 font-semibold">{formData.phone}</span> shortly to confirm delivery.
        </p>
        <div className="p-4 bg-slate-100 dark:bg-slate-800/40 rounded-xl text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
          <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">Order Summary:</div>
          <div>Product: {productName}</div>
          <div>Qty: {formData.quantity}</div>
          <div className="font-bold text-emerald-600 dark:text-emerald-400 mt-1">Total: ₦{totalAmount.toLocaleString()}</div>
        </div>
        <Button variant="outline" className="mt-4" onClick={() => setSubmitted(false)}>
          Place Another Order
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 font-sans">
      {/* Product Highlight */}
      <div className="p-3.5 bg-blue-500/5 border border-blue-500/10 rounded-2xl flex items-center justify-between text-xs text-blue-700 dark:text-blue-400 font-medium mb-1">
        <span className="flex items-center gap-1.5 truncate">
          <ShoppingBag className="h-4 w-4 shrink-0" />
          <span className="truncate">{productName}</span>
        </span>
        <span className="font-mono font-bold text-[13px] text-blue-800 dark:text-blue-300">
          ₦{customPrice.toLocaleString()}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Full Name *</label>
          <input
            required
            type="text"
            placeholder="John Doe"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 focus:border-blue-500 outline-none text-sm text-slate-900 dark:text-white transition-colors"
            disabled={isPending}
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Phone (WhatsApp) *</label>
          <input
            required
            type="tel"
            placeholder="080XXXXXXXX"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 focus:border-blue-500 outline-none text-sm text-slate-900 dark:text-white transition-colors"
            disabled={isPending}
          />
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
        <input
          type="email"
          placeholder="your@email.com (optional)"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 focus:border-blue-500 outline-none text-sm text-slate-900 dark:text-white transition-colors"
          disabled={isPending}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Delivery Address *</label>
          <input
            required
            type="text"
            placeholder="Street address and area..."
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 focus:border-blue-500 outline-none text-sm text-slate-900 dark:text-white transition-colors"
            disabled={isPending}
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">State *</label>
          <select
            value={formData.state}
            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 focus:border-blue-500 outline-none text-sm text-slate-900 dark:text-white transition-colors"
            disabled={isPending}
          >
            {NIGERIAN_STATES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 items-center bg-slate-50 dark:bg-slate-900/30 p-3 rounded-2xl border border-slate-200/50 dark:border-white/5">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Order Quantity</label>
          <div className="flex items-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, quantity: Math.max(1, prev.quantity - 1) }))}
              className="h-8 w-8 rounded-lg bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-white font-bold text-sm hover:opacity-85"
              disabled={isPending}
            >
              -
            </button>
            <span className="font-mono font-bold text-sm w-6 text-center">{formData.quantity}</span>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, quantity: prev.quantity + 1 }))}
              className="h-8 w-8 rounded-lg bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-white font-bold text-sm hover:opacity-85"
              disabled={isPending}
            >
              +
            </button>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Amount</span>
          <span className="font-mono font-black text-xl text-emerald-600 dark:text-emerald-400 block mt-0.5">
            ₦{totalAmount.toLocaleString()}
          </span>
          {customDiscount > 0 && (
            <span className="text-[9px] text-slate-400 line-through">
              ₦{subtotal.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      <Button type="submit" disabled={isPending} className="w-full py-6 text-base font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white shadow-lg shadow-blue-500/25 rounded-xl transition-all">
        {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
        Confirm Order (Pay on Delivery)
      </Button>
    </form>
  );
}
