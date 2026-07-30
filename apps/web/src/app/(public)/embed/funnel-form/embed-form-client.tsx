"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";
import { submitLead } from '@/app/(public)/funnel/actions';

export function EmbedFormClient() {
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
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
          productId: 'fake-product-id', // In a real scenario, this comes from URL or props
          totalAmount: 299 * formData.quantity
        });
        setSubmitted(true);
      } catch (err) {
        console.error("Failed to submit lead", err);
      }
    });
  };

  if (submitted) {
    return (
      <div className="py-8 text-center space-y-4">
        <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto animate-bounce" />
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">Order Received!</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Thank you, <span className="font-semibold text-slate-700 dark:text-white">{formData.fullName}</span>! Our team will call <span className="text-blue-500">{formData.phone}</span> shortly.
        </p>
        <Button variant="outline" className="mt-4" onClick={() => setSubmitted(false)}>
          Place Another Order
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name *</label>
        <input
          required
          type="text"
          placeholder="e.g. John Doe"
          value={formData.fullName}
          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
          className="w-full mt-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 focus:border-blue-500 outline-none text-sm text-slate-900 dark:text-white transition-colors"
          disabled={isPending}
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Phone Number (WhatsApp) *</label>
        <input
          required
          type="tel"
          placeholder="e.g. +234 801 234 5678"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className="w-full mt-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 focus:border-blue-500 outline-none text-sm text-slate-900 dark:text-white transition-colors"
          disabled={isPending}
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Delivery Address *</label>
        <textarea
          required
          rows={2}
          placeholder="Street address, city, state..."
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          className="w-full mt-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 focus:border-blue-500 outline-none text-sm text-slate-900 dark:text-white resize-none transition-colors"
          disabled={isPending}
        />
      </div>

      <Button type="submit" disabled={isPending} className="w-full py-6 text-base font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg rounded-xl transition-all">
        {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
        Confirm Order (Pay on Delivery)
      </Button>
    </form>
  );
}
