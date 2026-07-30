import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, UserPlus, Mail, Phone, Lock } from "lucide-react";

export default function StaffPage() {
  const staffMembers = [
    { name: "Amina Bello", email: "amina@mufasalab.com", role: "Super Admin", department: "Executive", status: "Active" },
    { name: "Chidi Okonkwo", email: "chidi@mufasalab.com", role: "Warehouse Manager", department: "Logistics", status: "Active" },
    { name: "Tunde Bakare", email: "tunde@mufasalab.com", role: "Call Center Agent", department: "Sales & Support", status: "Active" },
    { name: "Grace Danjuma", email: "grace@mufasalab.com", role: "Delivery Driver", department: "Fulfillment", status: "On Duty" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Staff & Role Permissions</h2>
          <p className="text-sm text-slate-500">Manage team profiles, granular role-based access control (RBAC), and activity audits.</p>
        </div>
        <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg flex items-center gap-2">
          <UserPlus className="h-4 w-4" /> Invite Staff Member
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>Team Directory</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {staffMembers.map((member, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold">
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{member.name}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {member.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">{member.role}</Badge>
                        <p className="text-xs text-slate-400 mt-1">{member.department}</p>
                      </div>
                      <Button variant="ghost" size="sm">Manage</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-purple-500" /> System Roles Matrix
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { role: "Super Admin", access: "Full system access & configs" },
                { role: "Warehouse Manager", access: "Inventory, transfers, shipments" },
                { role: "Call Center Agent", access: "Leads queue, call logs, CRM" },
                { role: "Delivery Driver", access: "Mobile POD capture, route updates" },
                { role: "Finance / Accountant", access: "Read-only financial reporting" },
              ].map((r, i) => (
                <div key={i} className="p-3 rounded-lg bg-white/30 dark:bg-slate-900/30 border border-white/10 space-y-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{r.role}</p>
                  <p className="text-xs text-slate-500">{r.access}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
