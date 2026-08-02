'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Globe, Key, Save, Loader2, CheckCircle2, Clock } from "lucide-react";
import { saveSettings } from '@/app/(dashboard)/settings/actions';

export function SettingsClient({ initialSettings }: { initialSettings?: Record<string, string> }) {
  const [isPending, startTransition] = useTransition();
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const formData = new FormData(e.target as HTMLFormElement);
        await saveSettings(formData);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } catch (err) {
        console.error(err);
      }
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl font-sans">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Organization & Platform Settings</h2>
        <p className="text-sm text-slate-500">Configure business profiles, API integrations, tax/shipping rules, logistics alerts, and security policies.</p>
      </div>

      <div className="space-y-6">
        <Card className="glass-panel border-white/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-blue-500" /> Company Profile & Localization
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-500">Company Legal Name</label>
                <input name="companyName" type="text" defaultValue={initialSettings?.companyName || "Mufasa Lab International Ltd."} className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm focus:outline-none focus:border-blue-500" disabled={isPending} />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Default Currency</label>
                <input name="currency" type="text" defaultValue={initialSettings?.currency || "USD ($) / NGN (₦)"} className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm focus:outline-none focus:border-blue-500" disabled={isPending} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-rose-500" /> Logistics & Delivery Rules
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-500">Overdue Delivery Alert Threshold (Hours)</label>
                <input name="overdue_delivery_threshold_hours" type="number" min="1" max="720" defaultValue={initialSettings?.overdue_delivery_threshold_hours || "24"} className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm focus:outline-none focus:border-rose-500" disabled={isPending} required />
                <p className="text-[10px] text-slate-400 mt-1">Orders with delivery status unchanged for longer than this time will be flagged as overdue.</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Abandoned Orders Threshold (Hours)</label>
                <input name="abandoned_orders_threshold_hours" type="number" min="1" max="720" defaultValue={initialSettings?.abandoned_orders_threshold_hours || "24"} className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm focus:outline-none focus:border-rose-500" disabled={isPending} required />
                <p className="text-[10px] text-slate-400 mt-1">"NEW" orders untouched for this duration will be listed in Abandoned Orders.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-purple-500" /> API Integration Keys
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500">Supabase Project URL</label>
                <input name="supabaseUrl" type="text" defaultValue={initialSettings?.supabaseUrl || "https://your-project.supabase.co"} className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm font-mono focus:outline-none focus:border-purple-500" disabled={isPending} />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">WhatsApp Business API Webhook Key</label>
                <input name="whatsappKey" type="password" defaultValue={initialSettings?.whatsappKey || "••••••••••••••••••••••••"} className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm font-mono focus:outline-none focus:border-purple-500" disabled={isPending} />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Twilio Soft-Phone Account SID</label>
                <input name="twilioKey" type="password" defaultValue={initialSettings?.twilioKey || "••••••••••••••••••••••••"} className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm font-mono focus:outline-none focus:border-purple-500" disabled={isPending} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-emerald-500">💰</span> Call Center Commissions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-500">Commission Type</label>
                <select name="commission_type" defaultValue={initialSettings?.commission_type || "FLAT"} className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm focus:outline-none focus:border-emerald-500" disabled={isPending}>
                  <option value="FLAT">Flat Fee per Delivery</option>
                  <option value="PERCENTAGE">Percentage of Order Amount</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Commission Value</label>
                <input name="commission_value" type="number" step="0.01" min="0" defaultValue={initialSettings?.commission_value || "0"} className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm font-mono focus:outline-none focus:border-emerald-500" disabled={isPending} />
                <p className="text-[10px] text-slate-400 mt-1">If Flat Fee, enter the exact amount. If Percentage, enter the percentage (e.g., 10 for 10%).</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end items-center gap-4">
          {showSuccess && (
            <span className="text-emerald-500 text-sm flex items-center gap-1 animate-pulse">
              <CheckCircle2 className="h-4 w-4" /> Settings Saved
            </span>
          )}
          <Button type="submit" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 text-white shadow-lg flex items-center gap-2" disabled={isPending}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Configuration
          </Button>
        </div>
      </div>
    </form>
  );
}
