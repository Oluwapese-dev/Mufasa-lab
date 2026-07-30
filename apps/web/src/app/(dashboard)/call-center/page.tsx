import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Phone, PhoneOff, MicOff, Pause, Users, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function CallCenterPage() {
  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Call Center</h2>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
            <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse inline-block"></span>
            Agent Available
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 flex-1">
        {/* Active Call / Dialer Panel */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="glass-panel overflow-hidden border-0 bg-gradient-to-br from-white/40 to-white/10 dark:from-slate-900/40 dark:to-slate-900/10 shadow-xl relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 pointer-events-none" />
            <CardHeader className="text-center pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Call</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center py-8 relative z-10">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-3xl text-white shadow-inner font-semibold mb-4 ring-4 ring-white/20 dark:ring-black/20">
                JD
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">John Doe</h3>
              <p className="text-slate-500 dark:text-slate-400 font-medium tracking-widest mt-1">+234 801 234 5678</p>
              
              <div className="text-4xl font-light tracking-tighter text-slate-800 dark:text-slate-200 my-8">
                04:23
              </div>

              <div className="flex items-center gap-6">
                <Button variant="outline" size="icon" className="h-16 w-16 rounded-full glass-panel border-white/20 dark:border-slate-700 hover:bg-white/40 dark:hover:bg-slate-800 transition-all">
                  <MicOff className="h-6 w-6 text-slate-600 dark:text-slate-300" />
                </Button>
                <Button variant="outline" size="icon" className="h-16 w-16 rounded-full glass-panel border-white/20 dark:border-slate-700 hover:bg-white/40 dark:hover:bg-slate-800 transition-all">
                  <Pause className="h-6 w-6 text-slate-600 dark:text-slate-300" />
                </Button>
                <Button variant="destructive" size="icon" className="h-20 w-20 rounded-full shadow-lg hover:scale-105 transition-transform bg-red-500 hover:bg-red-600">
                  <PhoneOff className="h-8 w-8" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Notes */}
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle className="text-lg">Call Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea 
                placeholder="Type your notes here during the call..." 
                className="min-h-[150px] bg-white/50 dark:bg-slate-950/50 border-white/20 dark:border-slate-800 backdrop-blur-md resize-none"
              />
              <div className="flex justify-end gap-2">
                <Button variant="outline" className="glass-panel">Save to Profile</Button>
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0">Create Ticket</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar / Queue */}
        <div className="space-y-6">
          <Card className="glass-panel h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Call Queue</CardTitle>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">3 Waiting</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "Jane Smith", time: "02:15 waiting", type: "Inbound" },
                  { name: "Unknown Caller", time: "01:05 waiting", type: "Inbound" },
                  { name: "Bob Johnson", time: "Scheduled", type: "Outbound" },
                ].map((call, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800/50 hover:bg-white/60 dark:hover:bg-slate-800/60 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                        <Users className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 transition-colors">{call.name}</p>
                        <p className="text-xs text-slate-500">{call.type} • {call.time}</p>
                      </div>
                    </div>
                    <Button size="icon" variant="ghost" className="rounded-full h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-100 dark:hover:bg-green-900/30">
                      <Phone className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200/50 dark:border-slate-800/50">
                <h4 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
                  <History className="h-4 w-4" /> Recent Calls
                </h4>
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Phone className="h-3 w-3 text-slate-400" />
                        <span className="text-sm text-slate-600 dark:text-slate-300">+234 80{i} ...</span>
                      </div>
                      <span className="text-xs text-slate-400">2h ago</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
