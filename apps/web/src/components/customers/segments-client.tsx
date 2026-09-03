'use client';

import { useState, useTransition } from 'react';
import { Users, Send, Crown, Repeat, AlertTriangle, UserX, MessageSquare, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { sendWhatsAppBroadcast } from "@/app/(dashboard)/customers/segments/actions";
import { useCountry } from "@/components/providers/country-provider";
import { getCurrencySymbol } from "@/lib/utils";

export function SegmentsClient({ customers }: { customers: any[] }) {
  const { country } = useCountry();
  const [isPending, startTransition] = useTransition();
  const [selectedSegment, setSelectedSegment] = useState<'VIP' | 'REPEAT' | 'AT_RISK' | 'INACTIVE'>('VIP');
  const [broadcastMessage, setBroadcastMessage] = useState(
    "Hello {first_name}! We noticed you loved our premium items. Enjoy 15% OFF your next order with code VIP15!"
  );
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Group customers by segment
  const vipCustomers = customers.filter(c => (c.orders?.length || 0) >= 3 || (c.total_spent || 0) > 50000);
  const repeatCustomers = customers.filter(c => (c.orders?.length || 0) === 2);
  const atRiskCustomers = customers.filter(c => (c.orders?.length || 0) === 1);
  const inactiveCustomers = customers.filter(c => (c.orders?.length || 0) === 0);

  const getActiveList = () => {
    switch (selectedSegment) {
      case 'VIP': return vipCustomers;
      case 'REPEAT': return repeatCustomers;
      case 'AT_RISK': return atRiskCustomers;
      case 'INACTIVE': return inactiveCustomers;
    }
  };

  const activeList = getActiveList();

  const handleLaunchCampaign = () => {
    startTransition(async () => {
      const res = await sendWhatsAppBroadcast(selectedSegment, broadcastMessage);
      if (res.success) {
        setFeedback({ type: 'success', text: res.message || 'Campaign launched!' });
      } else {
        setFeedback({ type: 'error', text: res.error || 'Failed to launch WhatsApp campaign.' });
      }
    });
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Segment Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card 
          onClick={() => setSelectedSegment('VIP')}
          className={`cursor-pointer transition-all ${
            selectedSegment === 'VIP' ? 'ring-2 ring-amber-500 scale-105 shadow-xl' : 'opacity-80 hover:opacity-100'
          } bg-gradient-to-br from-amber-500/10 to-yellow-500/5 border-amber-500/30`}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider flex items-center justify-between">
              <span>VIP Champions</span>
              <Crown className="h-5 w-5 text-amber-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-amber-700 dark:text-amber-300">
              {vipCustomers.length}
            </div>
            <p className="text-xs text-slate-500 mt-1">3+ orders or {getCurrencySymbol(country)}50k+ spend</p>
          </CardContent>
        </Card>

        <Card 
          onClick={() => setSelectedSegment('REPEAT')}
          className={`cursor-pointer transition-all ${
            selectedSegment === 'REPEAT' ? 'ring-2 ring-emerald-500 scale-105 shadow-xl' : 'opacity-80 hover:opacity-100'
          } bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-500/30`}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center justify-between">
              <span>Repeat Buyers</span>
              <Repeat className="h-5 w-5 text-emerald-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-emerald-700 dark:text-emerald-300">
              {repeatCustomers.length}
            </div>
            <p className="text-xs text-slate-500 mt-1">High re-order likelihood</p>
          </CardContent>
        </Card>

        <Card 
          onClick={() => setSelectedSegment('AT_RISK')}
          className={`cursor-pointer transition-all ${
            selectedSegment === 'AT_RISK' ? 'ring-2 ring-rose-500 scale-105 shadow-xl' : 'opacity-80 hover:opacity-100'
          } bg-gradient-to-br from-rose-500/10 to-pink-500/5 border-rose-500/30`}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider flex items-center justify-between">
              <span>At-Risk Customers</span>
              <AlertTriangle className="h-5 w-5 text-rose-500" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-rose-700 dark:text-rose-300">
              {atRiskCustomers.length}
            </div>
            <p className="text-xs text-slate-500 mt-1">1 order, pending winback</p>
          </CardContent>
        </Card>

        <Card 
          onClick={() => setSelectedSegment('INACTIVE')}
          className={`cursor-pointer transition-all ${
            selectedSegment === 'INACTIVE' ? 'ring-2 ring-slate-500 scale-105 shadow-xl' : 'opacity-80 hover:opacity-100'
          } bg-slate-50 dark:bg-slate-900 border-white/20`}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Inactive / Leads</span>
              <UserX className="h-5 w-5 text-slate-400" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black font-mono text-slate-700 dark:text-slate-300">
              {inactiveCustomers.length}
            </div>
            <p className="text-xs text-slate-500 mt-1">Registered, no orders yet</p>
          </CardContent>
        </Card>
      </div>

      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between ${
          feedback.type === 'error' ? 'bg-rose-500/10 text-rose-600 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
        }`}>
          <span className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" />
            {feedback.text}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setFeedback(null)} className="h-6 text-xs">Dismiss</Button>
        </div>
      )}

      {/* WhatsApp Broadcast Campaign Launcher */}
      <Card className="border-emerald-500/30 bg-emerald-500/5 shadow-xl overflow-hidden">
        <CardHeader className="bg-emerald-600 text-white p-5">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <MessageSquare className="h-5 w-5" /> WhatsApp Broadcast Campaign Manager
          </CardTitle>
          <CardDescription className="text-emerald-100 text-xs">
            Send bulk personalized WhatsApp promotional campaigns to {selectedSegment} Segment ({activeList.length} customers).
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">WhatsApp Broadcast Template</label>
            <Textarea
              value={broadcastMessage}
              onChange={e => setBroadcastMessage(e.target.value)}
              rows={3}
              className="glass-card border-emerald-500/30 text-xs font-mono"
            />
            <p className="text-[11px] text-slate-500">Available variables: <code className="bg-slate-200 dark:bg-slate-800 px-1 rounded text-slate-700 dark:text-slate-300">{"{first_name}"}</code></p>
          </div>

          <Button
            onClick={handleLaunchCampaign}
            disabled={isPending || activeList.length === 0}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12 px-6 rounded-xl text-xs shadow-lg shadow-emerald-600/30 flex items-center gap-2"
          >
            <Send className="h-4 w-4" /> {isPending ? 'Sending Broadcast...' : 'Launch WhatsApp Broadcast to ' + activeList.length + ' Customers'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
