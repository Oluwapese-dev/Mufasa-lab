import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, Shield, Key, Bell, Globe, Save } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Organization & Platform Settings</h2>
        <p className="text-sm text-slate-500">Configure business profiles, API integrations, tax/shipping rules, and security policies.</p>
      </div>

      <div className="space-y-6">
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-blue-500" /> Company Profile & Localization
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-500">Company Legal Name</label>
                <input type="text" defaultValue="Mufasa Lab International Ltd." className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Default Currency</label>
                <input type="text" defaultValue="USD ($) / NGN (₦)" className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-purple-500" /> API Integration Keys
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500">Supabase Project URL</label>
                <input type="text" defaultValue="https://your-project.supabase.co" className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm font-mono" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">WhatsApp Business API Webhook Key</label>
                <input type="password" defaultValue="••••••••••••••••••••••••" className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm font-mono" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500">Twilio Soft-Phone Account SID</label>
                <input type="password" defaultValue="••••••••••••••••••••••••" className="w-full mt-1 p-2 rounded-lg bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 text-sm font-mono" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg flex items-center gap-2">
            <Save className="h-4 w-4" /> Save Configuration
          </Button>
        </div>
      </div>
    </div>
  );
}
