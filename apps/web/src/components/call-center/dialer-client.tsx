'use client';

import { useState, useEffect, useTransition } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Play, Pause, Volume2, UserCheck, AlertCircle, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { logCallAttempt } from "@/app/(dashboard)/call-center/dialer/actions";
import { useRouter } from 'next/navigation';

export function DialerClient({ pendingLeads, recentLogs }: { pendingLeads: any[]; recentLogs: any[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [currentLeadIndex, setCurrentLeadIndex] = useState(0);
  const [callActive, setCallActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [disposition, setDisposition] = useState('CONFIRMED');
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const activeLead = pendingLeads[currentLeadIndex] || null;

  useEffect(() => {
    let interval: any = null;
    if (callActive) {
      interval = setInterval(() => {
        setTimerSeconds(s => s + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [callActive]);

  const handleStartCall = () => {
    if (!activeLead) return;
    setCallActive(true);
    setTimerSeconds(0);
  };

  const handleEndCall = () => {
    setCallActive(false);
  };

  const handleSubmitCallLog = () => {
    if (!activeLead) return;
    startTransition(async () => {
      const formData = new FormData();
      formData.append('leadId', activeLead.id);
      formData.append('disposition', disposition);
      formData.append('durationSeconds', timerSeconds.toString());
      formData.append('notes', notes);

      const res = await logCallAttempt(formData);
      if (res.success) {
        setFeedback({ type: 'success', text: "Call logged successfully!" });
        setNotes('');
        setTimerSeconds(0);
        setCallActive(false);
        if (currentLeadIndex < pendingLeads.length - 1) {
          setCurrentLeadIndex(prev => prev + 1);
        }
        router.refresh();
      } else {
        setFeedback({ type: 'error', text: res.error || "Failed to log call." });
      }
    });
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return (mins < 10 ? '0' + mins : mins) + ':' + (remainder < 10 ? '0' + remainder : remainder);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      {/* 1. Interactive WebRTC Call Console */}
      <div className="lg:col-span-2 space-y-6">
        <Card className="border-slate-200 dark:border-white/10 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl shadow-xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-xl font-black flex items-center gap-2">
                  <Phone className="h-6 w-6 animate-pulse" /> WebRTC Auto-Dialer Console
                </CardTitle>
                <CardDescription className="text-blue-100 text-xs mt-1">
                  Queue Auto-Dialer & Lead Confirmation Terminal
                </CardDescription>
              </div>
              <Badge className="bg-white/20 text-white font-mono border-none text-xs">
                Queue: {pendingLeads.length} Leads Remaining
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-6 space-y-6">
            {activeLead ? (
              <div className="space-y-6">
                {/* Active Lead Header Banner */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <span className="text-[10px] font-bold font-mono tracking-wider uppercase text-blue-500">
                      CURRENT QUEUE LEAD #{currentLeadIndex + 1}
                    </span>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                      {activeLead.customer_name || 'Valued Customer'}
                    </h2>
                    <p className="text-sm font-mono text-slate-500 flex items-center gap-2 mt-1">
                      <Phone className="h-4 w-4 text-emerald-500" /> {activeLead.phone || 'No phone'}
                    </p>
                  </div>
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20 font-bold px-3 py-1">
                    {activeLead.status || 'PENDING'}
                  </Badge>
                </div>

                {/* Call Control Timer & Actions */}
                <div className="p-6 rounded-3xl bg-gradient-to-b from-slate-900 to-slate-950 text-white flex flex-col items-center justify-center space-y-4 shadow-2xl border border-white/10">
                  <div className="text-4xl font-black font-mono tracking-widest text-emerald-400">
                    {formatTimer(timerSeconds)}
                  </div>
                  <p className="text-xs text-slate-400 font-medium">
                    {callActive ? 'Call in Progress (WebRTC Voice Session)' : 'Ready to Dial'}
                  </p>

                  <div className="flex items-center gap-4 pt-2">
                    {!callActive ? (
                      <Button
                        onClick={handleStartCall}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold h-14 px-8 rounded-2xl shadow-lg shadow-emerald-600/30 text-base flex items-center gap-2"
                      >
                        <Phone className="h-5 w-5" /> Start Call
                      </Button>
                    ) : (
                      <>
                        <Button
                          onClick={() => setIsMuted(!isMuted)}
                          variant="outline"
                          className="h-12 w-12 rounded-2xl border-white/20 text-white hover:bg-white/10 p-0"
                        >
                          {isMuted ? <MicOff className="h-5 w-5 text-rose-400" /> : <Mic className="h-5 w-5 text-emerald-400" />}
                        </Button>
                        <Button
                          onClick={handleEndCall}
                          className="bg-rose-600 hover:bg-rose-500 text-white font-bold h-14 px-8 rounded-2xl shadow-lg shadow-rose-600/30 text-base flex items-center gap-2"
                        >
                          <PhoneOff className="h-5 w-5" /> End Call
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {/* Disposition & Call Notes Form */}
                <div className="space-y-4 pt-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Select Call Disposition Tag
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { tag: 'CONFIRMED', label: 'Order Confirmed', color: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30' },
                      { tag: 'UNREACHABLE', label: 'Unreachable', color: 'bg-amber-500/15 text-amber-600 border-amber-500/30' },
                      { tag: 'BUSY', label: 'Busy / Callback', color: 'bg-sky-500/15 text-sky-600 border-sky-500/30' },
                      { tag: 'CANCELLED', label: 'Cancelled', color: 'bg-rose-500/15 text-rose-600 border-rose-500/30' },
                    ].map(item => (
                      <button
                        key={item.tag}
                        type="button"
                        onClick={() => setDisposition(item.tag)}
                        className={`p-3 rounded-xl border text-xs font-bold transition-all ${item.color} ${
                          disposition === item.tag ? 'ring-2 ring-blue-600 scale-105 shadow-md' : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Agent Call Notes & Instructions</label>
                    <Textarea
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder="Add customer feedback, delivery address verification notes, or callback instructions..."
                      rows={3}
                      className="bg-white dark:bg-slate-950 border-slate-200 dark:border-white/10 text-xs"
                    />
                  </div>

                  <Button
                    onClick={handleSubmitCallLog}
                    disabled={isPending}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl text-sm shadow-md"
                  >
                    {isPending ? 'Saving Call Record...' : 'Save & Next Lead in Queue →'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-slate-500 space-y-3">
                <CheckCircle2 className="h-16 w-16 mx-auto text-emerald-500 opacity-60" />
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">All Pending Leads Completed!</h3>
                <p className="text-xs">There are no more leads waiting in the auto-dialer queue.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 2. Recent Call Logs & Audio Playback Audit */}
      <div className="space-y-6">
        <Card className="border-slate-200 dark:border-white/10 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-indigo-500" /> Recent Agent Call History
            </CardTitle>
            <CardDescription className="text-xs">Recent call dispositions & duration logs.</CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {recentLogs.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No call logs recorded yet.</p>
            ) : (
              recentLogs.map((log: any) => (
                <div key={log.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 text-xs space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900 dark:text-white font-mono">
                      Lead #{log.lead_id?.slice(0, 6) || 'General'}
                    </span>
                    <Badge variant="outline" className="text-[10px] font-bold">
                      {log.disposition}
                    </Badge>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>Duration: {log.duration_seconds || 0}s</span>
                    <span>{new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  {log.notes && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 italic pt-1 border-t border-slate-200 dark:border-white/5">
                      "{log.notes}"
                    </p>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
