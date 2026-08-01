'use client';

import { useState, useTransition, useEffect } from "react";
import { CheckCircle2, Loader2, ShoppingBag } from "lucide-react";
import { submitLead } from '@/app/(public)/funnel/actions';

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", 
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT - Abuja", "Gombe", "Imo", 
  "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", 
  "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
];

interface DiscountTier {
  quantity: number;
  discount: number;
}

export function EmbedFormClient({
  productId,
  productName,
  customPrice,
  discountTiersStr,
  discountType,
  redirectUrl
}: {
  productId: string;
  productName: string;
  customPrice: number;
  discountTiersStr: string;
  discountType: 'flat' | 'percent';
  redirectUrl?: string;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    state: "Lagos",
    quantity: 1,
  });

  // Dynamically post form height to parent window for auto-resizing iframe
  useEffect(() => {
    const sendHeight = () => {
      if (typeof window !== "undefined" && window.parent) {
        const height = document.documentElement.scrollHeight || document.body.scrollHeight;
        window.parent.postMessage({ type: "mufasa-resize", height: height + 20 }, "*");
      }
    };
    sendHeight();
    window.addEventListener("resize", sendHeight);
    const observer = new MutationObserver(sendHeight);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    return () => {
      window.removeEventListener("resize", sendHeight);
      observer.disconnect();
    };
  }, [formData, submitted]);

  // Sync WhatsApp with Phone if checkbox is checked
  useEffect(() => {
    if (sameAsPhone) {
      setFormData(prev => ({ ...prev, whatsapp: prev.phone }));
    }
  }, [formData.phone, sameAsPhone]);

  // Parse discount tiers (format: "1:10,3:15")
  const parsedTiers: DiscountTier[] = [];
  if (discountTiersStr) {
    try {
      discountTiersStr.split(",").forEach(t => {
        const [q, d] = t.split(":");
        if (q && d) {
          parsedTiers.push({
            quantity: parseInt(q) || 1,
            discount: parseFloat(d) || 0
          });
        }
      });
      // Sort tiers in descending order of quantity threshold
      parsedTiers.sort((a, b) => b.quantity - a.quantity);
    } catch (e) {
      console.error("Failed to parse discount tiers", e);
    }
  }

  // Find active discount tier based on ordered quantity
  const activeTier = parsedTiers.find(t => formData.quantity >= t.quantity) || { quantity: 1, discount: 0 };
  const activeDiscountRate = activeTier.discount;

  const subtotal = formData.quantity * customPrice;
  const computedDiscount = discountType === 'percent' 
    ? (subtotal * (activeDiscountRate / 100)) 
    : (activeDiscountRate * formData.quantity); // Flat discount can scale with quantity or be per-item, standard is per item here

  const totalAmount = Math.max(0, subtotal - computedDiscount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        await submitLead({
          fullName: `${formData.firstName} ${formData.lastName}`.trim(),
          phone: formData.phone,
          whatsapp: formData.whatsapp,
          email: formData.email,
          address: formData.address,
          state: formData.state,
          quantity: formData.quantity,
          productId: productId,
          customPrice: customPrice,
          customDiscount: computedDiscount, // Save total computed discount value
          totalAmount: totalAmount
        });

        if (redirectUrl) {
          try {
            if (window.top) {
              window.top.location.href = redirectUrl;
            } else {
              window.location.href = redirectUrl;
            }
          } catch (redirectErr) {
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
        <p className="text-sm text-slate-650 dark:text-slate-300">
          Thank you, <span className="font-semibold text-slate-900 dark:text-white">{formData.firstName} {formData.lastName}</span>! Our team will call <span className="text-blue-600 dark:text-blue-400 font-semibold">{formData.phone}</span> shortly to confirm delivery.
        </p>
        <div className="p-4 bg-slate-100 dark:bg-slate-800/40 rounded-xl text-xs text-slate-600 dark:text-slate-350 max-w-xs mx-auto">
          <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">Order Summary:</div>
          <div>Product: {productName}</div>
          <div>Qty: {formData.quantity}</div>
          <div className="font-bold text-emerald-600 dark:text-emerald-400 mt-1 text-sm">Total: ₦{totalAmount.toLocaleString()}</div>
        </div>
        <button 
          onClick={() => setSubmitted(false)}
          className="mt-4 px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-white/10 rounded-lg hover:bg-slate-55 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 transition-colors"
        >
          Place Another Order
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 font-sans">
      {/* Product Highlight */}
      <div className="p-3.5 bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-500/10 rounded-2xl flex items-center justify-between text-xs text-blue-900 dark:text-blue-300 font-bold mb-1">
        <span className="flex items-center gap-1.5 truncate">
          <ShoppingBag className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
          <span className="truncate">{productName}</span>
        </span>
        <span className="font-mono font-bold text-[13px]">
          ₦{customPrice.toLocaleString()}
        </span>
      </div>

      {/* Name Fields */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">First Name *</label>
          <input
            required
            type="text"
            placeholder="John"
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold"
            disabled={isPending}
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">Last Name *</label>
          <input
            required
            type="text"
            placeholder="Doe"
            value={formData.lastName}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold"
            disabled={isPending}
          />
        </div>
      </div>

      {/* Phone & WhatsApp Fields */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">Phone Number *</label>
            <input
              required
              type="tel"
              placeholder="080XXXXXXXX"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold"
              disabled={isPending}
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">WhatsApp Number *</label>
            <input
              required
              type="tel"
              placeholder="080XXXXXXXX"
              value={formData.whatsapp}
              onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
              className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold"
              disabled={isPending || sameAsPhone}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none text-[10px] text-slate-600 dark:text-slate-400 font-bold ml-1">
          <input
            type="checkbox"
            checked={sameAsPhone}
            onChange={(e) => setSameAsPhone(e.target.checked)}
            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            disabled={isPending}
          />
          WhatsApp is same as Phone Number
        </label>
      </div>

      <div>
        <label className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">Email Address</label>
        <input
          type="email"
          placeholder="your@email.com (optional)"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold"
          disabled={isPending}
        />
      </div>

      {/* Address & State */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2">
          <label className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">Delivery Address *</label>
          <input
            required
            type="text"
            placeholder="Street address and area..."
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold"
            disabled={isPending}
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">State *</label>
          <select
            value={formData.state}
            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold"
            disabled={isPending}
          >
            {NIGERIAN_STATES.map((st) => (
              <option key={st} value={st} className="dark:bg-slate-950 dark:text-white">{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Quantity & Summary */}
      <div className="grid grid-cols-2 gap-4 items-center bg-slate-100/50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200 dark:border-white/5">
        <div>
          <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">Order Quantity</label>
          <div className="flex items-center gap-2 mt-1.5">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, quantity: Math.max(1, prev.quantity - 1) }))}
              className="h-8 w-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white font-bold text-sm hover:opacity-85 cursor-pointer active:scale-95 transition-transform"
              disabled={isPending}
            >
              -
            </button>
            <span className="font-mono font-bold text-sm w-6 text-center text-slate-900 dark:text-white">{formData.quantity}</span>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, quantity: prev.quantity + 1 }))}
              className="h-8 w-8 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-white font-bold text-sm hover:opacity-85 cursor-pointer active:scale-95 transition-transform"
              disabled={isPending}
            >
              +
            </button>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-bold text-slate-650 dark:text-slate-400 uppercase tracking-wider block">Total Amount</span>
          <span className="font-mono font-black text-xl text-emerald-600 dark:text-emerald-400 block mt-0.5">
            ₦{totalAmount.toLocaleString()}
          </span>
          {activeDiscountRate > 0 && (
            <span className="text-[10px] font-bold text-indigo-650 dark:text-indigo-400 block mt-0.5 animate-pulse">
              ({activeDiscountRate}{discountType === 'percent' ? '%' : '₦'} Plan Applied)
            </span>
          )}
          {computedDiscount > 0 && (
            <span className="text-[10px] text-slate-500 dark:text-slate-450 line-through">
              ₦{subtotal.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isPending} 
        className="w-full py-4 text-base font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white shadow-lg shadow-blue-500/25 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2 active:scale-[0.99]"
      >
        {isPending && <Loader2 className="h-5 w-5 animate-spin" />}
        Confirm Order (Pay on Delivery)
      </button>
    </form>
  );
}
