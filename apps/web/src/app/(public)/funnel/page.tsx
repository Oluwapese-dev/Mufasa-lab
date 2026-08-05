"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Truck, Clock, CheckCircle2, Sparkles, Loader2 } from "lucide-react";
import { submitLead } from "./actions";

export default function SalesFunnelPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    quantity: 1,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        await submitLead({
          ...formData,
          productId: 'fake-product-id', // In a real scenario, this comes from URL or state
          state: '',
          customDiscount: 0,
          totalAmount: 299 * formData.quantity
        });
        setSubmitted(true);
      } catch (err) {
        console.error("Failed to submit lead", err);
        // Normally show a toast here
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-purple-500 selection:text-white relative overflow-hidden">
      {/* Dynamic Background Effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-12 relative z-10">
        {/* Header Hero */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 text-xs font-semibold text-blue-400">
            <Sparkles className="h-3.5 w-3.5" /> Exclusive Limited Release
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            Mufasa Luxury Glass Edition Watch
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Engineered with sapphire glass crystal, automatic precision movement, and handcrafted leather finishing. Order now with Pay-on-Delivery across all major regions.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Product Highlights */}
          <div className="space-y-6">
            <div className="aspect-square rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 border border-white/10 flex items-center justify-center p-8 shadow-2xl relative overflow-hidden group">
              <div className="w-48 h-48 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-5xl font-extrabold shadow-2xl ring-4 ring-white/10">
                âŒš
              </div>
              <div className="absolute bottom-4 left-4 right-4 p-3 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 flex justify-between items-center text-xs">
                <span>Special Promo Price</span>
                <span className="text-lg font-bold text-emerald-400">$299.00 <span className="line-through text-slate-500 text-xs">$450.00</span></span>
              </div>
            </div>

            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                <Truck className="h-5 w-5 text-blue-400" />
                <span>Fast Nationwide Express Delivery (24 - 48 Hours)</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                <ShieldCheck className="h-5 w-5 text-purple-400" />
                <span>Pay on Delivery + 2-Year Official Warranty</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                <Clock className="h-5 w-5 text-amber-400" />
                <span>Only 14 Units Remaining in Local Warehouse</span>
              </div>
            </div>
          </div>

          {/* Lead Capture Form */}
          <Card className="bg-slate-900/80 border-white/10 backdrop-blur-xl text-white shadow-2xl">
            <CardHeader>
              <CardTitle className="text-xl">Place Your Order Below</CardTitle>
              <p className="text-xs text-slate-400">Fill in your delivery details. Our team will call you to confirm before shipping.</p>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="py-8 text-center space-y-4">
                  <CheckCircle2 className="h-16 w-16 text-emerald-400 mx-auto animate-bounce" />
                  <h3 className="text-2xl font-bold">Order Received!</h3>
                  <p className="text-sm text-slate-400">
                    Thank you, <span className="text-white font-semibold">{formData.fullName}</span>! Your order has been dispatched to our Call Center queue. An agent will call <span className="text-blue-400">{formData.phone}</span> shortly.
                  </p>
                  <Button variant="outline" className="mt-4 border-white/20 text-white hover:bg-white/10" onClick={() => setSubmitted(false)}>
                    Place Another Order
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-300">Full Name *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. John Doe"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full mt-1 p-3 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 outline-none text-sm text-white"
                      disabled={isPending}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300">Mobile Number *</label>
                    <input
                      required
                      type="tel"
                      placeholder="e.g. +234 801 234 5678"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full mt-1 p-3 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 outline-none text-sm text-white"
                      disabled={isPending}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300">WhatsApp Number</label>
                    <input
                      type="tel"
                      placeholder="Optional if same as mobile"
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      className="w-full mt-1 p-3 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 outline-none text-sm text-white"
                      disabled={isPending}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300">Delivery Address *</label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Street address, city, state..."
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full mt-1 p-3 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 outline-none text-sm text-white resize-none"
                      disabled={isPending}
                    />
                  </div>

                  <Button type="submit" disabled={isPending} className="w-full py-6 text-base font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:opacity-90 shadow-xl rounded-xl">
                    {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                    Confirm Order & Reserve Item
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
