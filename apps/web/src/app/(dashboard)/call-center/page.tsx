import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, MessageCircle, FileText, CheckCircle2 } from "lucide-react";

export default function CallCenterPage() {
  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Call Center Agent Workspace</h2>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm font-medium text-slate-600">Active (Taking calls)</span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3 flex-1 min-h-0">
        {/* Left Column: Task Queue */}
        <Card className="col-span-1 flex flex-col shadow-sm">
          <CardHeader className="bg-slate-50 border-b">
            <CardTitle className="text-lg">Task Queue</CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-y-auto">
            <div className="divide-y">
              {[
                { name: "John Doe", intent: "Abandoned Cart", time: "10 mins ago", priority: "high" },
                { name: "Sarah Smith", intent: "New Lead", time: "1 hour ago", priority: "medium" },
                { name: "Michael Obi", intent: "Delivery Follow-up", time: "3 hours ago", priority: "low" },
              ].map((task, i) => (
                <div key={i} className={`p-4 hover:bg-slate-50 cursor-pointer ${i === 0 ? 'bg-blue-50/50 border-l-4 border-blue-500' : ''}`}>
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-semibold">{task.name}</span>
                    <span className="text-xs text-slate-400">{task.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      task.priority === 'high' ? 'bg-red-100 text-red-700' :
                      task.priority === 'medium' ? 'bg-orange-100 text-orange-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {task.intent}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Customer 360 & Actions */}
        <div className="col-span-2 flex flex-col gap-6 h-full overflow-hidden">
          
          {/* Customer Profile & Script */}
          <Card className="shadow-sm">
            <CardHeader className="bg-slate-50 border-b pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl">John Doe</CardTitle>
                  <p className="text-sm text-slate-500 mt-1">+234 801 234 5678 • john.doe@example.com</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="default" className="bg-green-600 hover:bg-green-700 text-white gap-2">
                    <Phone className="h-4 w-4" /> Call Now
                  </Button>
                  <Button variant="outline" className="gap-2 text-green-600 border-green-200 hover:bg-green-50">
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-6">
                <h4 className="font-semibold text-blue-900 flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4" /> Recommended Script
                </h4>
                <p className="text-blue-800 text-sm italic">
                  "Hello John! This is Admin from Mufasa Lab. I noticed you were looking at the Mufasa Hoodie but didn't complete your order. Is there anything I can help you with or any questions I can answer?"
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 mb-2">Previous Interactions</h4>
                  <ul className="space-y-3 text-sm text-slate-600">
                    <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" /> SMS Sent yesterday</li>
                    <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-green-500" /> Visited checkout page 10 mins ago</li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 mb-2">Cart Contents</h4>
                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-md border">
                    <div className="h-12 w-12 bg-slate-200 rounded" />
                    <div>
                      <p className="font-medium text-sm">Mufasa Hoodie (L)</p>
                      <p className="text-sm text-slate-500">₦25,000.00</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Log Outcome */}
          <Card className="flex-1 shadow-sm">
            <CardHeader className="bg-slate-50 border-b pb-4">
              <CardTitle className="text-lg">Log Outcome</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                <Button variant="outline" className="h-auto py-3 px-4 flex flex-col items-center gap-2 border-green-200 hover:bg-green-50 hover:text-green-700">
                  <CheckCircle2 className="h-5 w-5" /> Order Confirmed
                </Button>
                <Button variant="outline" className="h-auto py-3 px-4 flex flex-col items-center gap-2 border-blue-200 hover:bg-blue-50 hover:text-blue-700">
                  <Phone className="h-5 w-5" /> Callback Scheduled
                </Button>
                <Button variant="outline" className="h-auto py-3 px-4 flex flex-col items-center gap-2 hover:bg-slate-100">
                  <MessageCircle className="h-5 w-5" /> Left Voicemail
                </Button>
                <Button variant="outline" className="h-auto py-3 px-4 flex flex-col items-center gap-2 border-red-200 hover:bg-red-50 hover:text-red-700">
                  <FileText className="h-5 w-5" /> Not Interested
                </Button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Notes</label>
                  <textarea 
                    className="w-full min-h-[100px] p-3 rounded-md border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900" 
                    placeholder="Enter details from the call..."
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline">Skip Task</Button>
                  <Button>Save & Next Task</Button>
                </div>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
