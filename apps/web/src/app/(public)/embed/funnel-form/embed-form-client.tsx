'use client';

import { useState, useTransition, useEffect, useRef, useCallback } from "react";
import { CheckCircle2, Loader2, ShoppingBag } from "lucide-react";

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
  const [submitError, setSubmitError] = useState<string | null>(null);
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

  const cartSessionIdRef = useRef<string>("");

  useEffect(() => {
    // Generate a unique session ID for this cart on mount if it doesn't exist
    if (!cartSessionIdRef.current) {
      cartSessionIdRef.current = crypto.randomUUID();
    }
  }, []);

  const activeDiscountRateRef = useRef<number>(0);
  const computedDiscountRef = useRef<number>(0);
  const totalAmountRef = useRef<number>(0);

  // Dynamically post form height to parent window using a stable wrapper element height
  useEffect(() => {
    const sendHeight = () => {
      if (typeof window !== "undefined" && window.parent) {
        const card = document.getElementById("mufasa-card-container");
        if (card) {
          // Measure the actual card container height (includes headers, padding, and form)
          const height = card.offsetHeight || card.scrollHeight;
          window.parent.postMessage({ type: "mufasa-resize", height: height + 24 }, "*");
        }
      }
    };

    sendHeight();
    
    // Trigger on window resize or when DOM elements update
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
      // Sort tiers in ascending order of quantity for display
      parsedTiers.sort((a, b) => a.quantity - b.quantity);
    } catch (e) {
      console.error("Failed to parse discount tiers", e);
    }
  }

  // Find active discount tier based on ordered quantity
  // Search from highest quantity threshold down to lowest
  const sortedTiersForMatch = [...parsedTiers].sort((a, b) => b.quantity - a.quantity);
  const activeTier = sortedTiersForMatch.find(t => formData.quantity >= t.quantity) || { quantity: 1, discount: 0 };
  const activeDiscountRate = activeTier.discount;

  const subtotal = formData.quantity * customPrice;
  const computedDiscount = discountType === 'percent' 
    ? (subtotal * (activeDiscountRate / 100)) 
    : (activeDiscountRate * formData.quantity);

  const totalAmount = Math.max(0, subtotal - computedDiscount);

  activeDiscountRateRef.current = activeDiscountRate;
  computedDiscountRef.current = computedDiscount;
  totalAmountRef.current = totalAmount;

  // Debounced save for abandoned carts
  useEffect(() => {
    if (!cartSessionIdRef.current || submitted) return;

    const timer = setTimeout(() => {
      // Only save if at least some basic contact info is entered
      if (formData.firstName || formData.phone || formData.email) {
        fetch('/api/abandoned-carts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cartSessionId: cartSessionIdRef.current,
            firstName: formData.firstName,
            lastName: formData.lastName,
            phone: formData.phone,
            whatsapp: formData.whatsapp,
            email: formData.email,
            address: formData.address,
            state: formData.state,
            quantity: formData.quantity,
            productId: productId,
            customPrice: customPrice,
            totalAmount: totalAmountRef.current,
          })
        }).catch(err => console.error("Failed to save abandoned cart", err));
      }
    }, 2000); // Debounce for 2 seconds

    return () => clearTimeout(timer);
  }, [formData, submitted, productId, customPrice]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    startTransition(async () => {
      try {
        const response = await fetch('/api/submit-lead', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            fullName: `${formData.firstName} ${formData.lastName}`.trim(),
            phone: formData.phone,
            whatsapp: formData.whatsapp,
            email: formData.email,
            address: formData.address,
            state: formData.state,
            quantity: formData.quantity,
            productId: productId,
            customPrice: customPrice,
            customDiscount: computedDiscount,
            totalAmount: totalAmount
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          setSubmitError(result.error || "Submission failed. Please try again.");
          return;
        }

        // Clean up the abandoned cart on successful submission
        if (cartSessionIdRef.current) {
          fetch(`/api/abandoned-carts?cartSessionId=${cartSessionIdRef.current}`, {
            method: 'DELETE',
          }).catch(err => console.error("Failed to clear abandoned cart", err));
        }

        if (redirectUrl) {
          try {
            if (window.top) {
              window.top.location.href = redirectUrl;
            } else {
              window.location.href = redirectUrl;
            }
          } catch {
            window.location.href = redirectUrl;
          }
        } else {
          setSubmitted(true);
        }
      } catch (err) {
        console.error("Failed to submit lead", err);
        setSubmitError("Network error. Please check your connection and try again.");
      }
    });
  };

  if (submitted) {
    return (
      <div id="mufasa-form-wrapper" className="py-8 text-center space-y-4 font-sans text-slate-900 dark:text-white">
        <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold">Order Received!</h3>
        <p className="text-sm text-slate-700 dark:text-slate-300">
          Thank you, <span className="font-bold text-slate-900 dark:text-white">{formData.firstName} {formData.lastName}</span>! Our team will call <span className="text-blue-600 dark:text-blue-400 font-bold">{formData.phone}</span> shortly to confirm delivery.
        </p>
        <div className="p-4 bg-slate-100 dark:bg-slate-800/40 rounded-xl text-xs text-slate-700 dark:text-slate-350 max-w-xs mx-auto">
          <div className="font-bold text-slate-900 dark:text-slate-200 mb-1">Order Summary:</div>
          <div>Product: {productName}</div>
          <div>Qty: {formData.quantity}</div>
          <div className="font-bold text-emerald-600 dark:text-emerald-400 mt-1 text-sm">Total: ₦{totalAmount.toLocaleString()}</div>
        </div>
        <button 
          onClick={() => setSubmitted(false)}
          className="mt-4 px-4 py-2 text-xs font-semibold border border-slate-300 dark:border-white/10 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300 transition-colors"
        >
          Place Another Order
        </button>
      </div>
    );
  }

  return (
    <div id="mufasa-form-wrapper" className="w-full text-slate-900 dark:text-white">
      <form onSubmit={handleSubmit} className="space-y-4 font-sans">
        {/* Product Highlight */}
        <div className="p-3.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-500/20 rounded-2xl flex items-center justify-between text-xs text-blue-900 dark:text-blue-200 font-bold mb-1">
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
            <label className="text-[11px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">First Name *</label>
            <input
              required
              type="text"
              placeholder="John"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-955 border border-slate-300 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold placeholder:text-slate-500 dark:placeholder:text-slate-400"
              disabled={isPending}
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">Last Name *</label>
            <input
              required
              type="text"
              placeholder="Doe"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-955 border border-slate-300 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold placeholder:text-slate-500 dark:placeholder:text-slate-400"
              disabled={isPending}
            />
          </div>
        </div>

        {/* Phone & WhatsApp Fields */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">Phone Number *</label>
              <input
                required
                type="tel"
                placeholder="080XXXXXXXX"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-955 border border-slate-300 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold placeholder:text-slate-500 dark:placeholder:text-slate-400"
                disabled={isPending}
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">WhatsApp Number *</label>
              <input
                required
                type="tel"
                placeholder="080XXXXXXXX"
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-955 border border-slate-300 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold placeholder:text-slate-500 dark:placeholder:text-slate-400 disabled:opacity-60"
                disabled={isPending || sameAsPhone}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer select-none text-[10px] text-slate-700 dark:text-slate-300 font-extrabold ml-1">
            <input
              type="checkbox"
              checked={sameAsPhone}
              onChange={(e) => setSameAsPhone(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
              disabled={isPending}
            />
            WhatsApp is same as Phone Number
          </label>
        </div>

        <div>
          <label className="text-[11px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">Email Address</label>
          <input
            type="email"
            placeholder="your@email.com (optional)"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-955 border border-slate-300 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold placeholder:text-slate-500 dark:placeholder:text-slate-400"
            disabled={isPending}
          />
        </div>

        {/* Address & State */}
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            <label className="text-[11px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">Delivery Address *</label>
            <input
              required
              type="text"
              placeholder="Street address and area..."
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-955 border border-slate-300 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold placeholder:text-slate-500 dark:placeholder:text-slate-400"
              disabled={isPending}
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">State *</label>
            <select
              value={formData.state}
              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              className="w-full mt-1.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-955 border border-slate-300 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 outline-none text-sm text-slate-900 dark:text-white transition-all font-semibold"
              disabled={isPending}
            >
              {NIGERIAN_STATES.map((st) => (
                <option key={st} value={st} className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-semibold">{st}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Discount Tiers Display */}
        {parsedTiers.length > 0 && (
          <div className="px-3.5 py-2.5 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-500/10 rounded-2xl text-[11px] text-indigo-900 dark:text-indigo-300 font-semibold mb-2 space-y-1">
            <div className="uppercase tracking-wider text-[9px] text-indigo-500 dark:text-indigo-400 font-black">Volume Discount Plans:</div>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {parsedTiers.map((t, idx) => (
                <span key={idx} className="flex items-center gap-1">
                  <span className="bg-indigo-100 dark:bg-indigo-500/20 px-1.5 py-0.5 rounded text-[10px] font-bold text-indigo-800 dark:text-indigo-300">Buy {t.quantity}+ Qty</span>
                  <span>&rarr;</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-extrabold">
                    {discountType === 'percent' ? `Get ${t.discount}% off` : `Get ₦${t.discount.toLocaleString()} off`}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Quantity & Summary */}
        <div className="grid grid-cols-2 gap-4 items-center bg-slate-100/50 dark:bg-slate-955/40 p-4 rounded-2xl border border-slate-300 dark:border-white/10">
          <div>
            <label className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">Order Quantity</label>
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
            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">Total Amount</span>
            <span className="font-mono font-black text-xl text-emerald-600 dark:text-emerald-400 block mt-0.5">
              ₦{totalAmount.toLocaleString()}
            </span>
            {activeDiscountRate > 0 && (
              <span className="text-[10px] font-bold text-indigo-650 dark:text-indigo-400 block mt-0.5 animate-pulse">
                ({activeDiscountRate}{discountType === 'percent' ? '%' : '₦'} Plan Applied)
              </span>
            )}
            {computedDiscount > 0 && (
              <span className="text-[10px] text-slate-500 dark:text-slate-400 line-through">
                ₦{subtotal.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        {submitError && (
          <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 rounded-xl text-xs text-red-700 dark:text-red-400 font-semibold">
            ⚠️ {submitError}
          </div>
        )}

        <button 
          type="submit" 
          disabled={isPending} 
          className="w-full py-4 text-base font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white shadow-lg shadow-blue-500/25 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2 active:scale-[0.99] border-none outline-none font-sans"
        >
          {isPending && <Loader2 className="h-5 w-5 animate-spin" />}
          {isPending ? "Submitting..." : "Confirm Order (Pay on Delivery)"}
        </button>
      </form>
    </div>
  );
}
