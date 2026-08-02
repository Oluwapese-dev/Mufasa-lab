import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { StaffTableClient } from '@/components/staff/staff-table-client';

export const metadata = {
  title: 'Staff | Mufasa CRM'
};


export const dynamic = 'force-dynamic';

export default async function StaffPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Check if user is an admin
  const { data: currentUserProfile } = await supabase
    .from("staff_profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = (currentUserProfile?.role || "").toUpperCase();
  if (role !== "SUPER_ADMIN" && role !== "ADMIN") {
    redirect("/orders/today"); // Redirect non-admins away
  }

  const [{ data: staffMembers, error }, { data: partners }] = await Promise.all([
    supabase
      .from("staff_profiles")
      .select("*")
      .order("full_name", { ascending: true }),
    supabase
      .from("logistics_partners")
      .select("id, company_name, region")
      .order("company_name", { ascending: true })
  ]);

  if (error) {
    console.error("Error fetching staff profiles:", error);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Staff & Role Permissions
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Super Admin control center: Create full staff user accounts, configure credentials, and assign role-based access.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="glass-panel border-white/20">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">Team Directory</CardTitle>
            </CardHeader>
            <CardContent>
              <StaffTableClient 
                initialStaff={staffMembers || []} 
                hubs={partners || []} 
              />
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="glass-panel border-white/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-white text-base">
                <Lock className="h-4 w-4 text-purple-500" /> System Roles Matrix
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { role: "SUPER_ADMIN", color: "text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20", access: "Full system access, configs, user creation & financials" },
                { role: "OPERATIONS_MANAGER", color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20", access: "Analytics, CRM oversight, logistics & ops workflows" },
                { role: "WAREHOUSE_MANAGER", color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20", access: "Warehouse inventory, stock movements & adjustments" },
                { role: "HUB_MANAGER", color: "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20", access: "Assigned hub dispatch, scanner, NDR & COD collections" },
                { role: "CALL_CENTER_AGENT", color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20", access: "Leads queue, WebRTC dialer, call scripts & orders" },
                { role: "CALL_CENTER_SUPERVISOR", color: "text-teal-600 dark:text-teal-400 bg-teal-500/10 border-teal-500/20", access: "Agent assignment, scripts setup & abandoned orders" },
                { role: "DELIVERY_DRIVER", color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20", access: "Mobile driver delivery app & proof-of-delivery (POD)" },
                { role: "FINANCE_ACCOUNTANT", color: "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20", access: "COD remittances, hub balances & financial payouts" },
              ].map((r, i) => (
                <div key={i} className={`p-3 rounded-xl border ${r.color} backdrop-blur-sm space-y-1 transition-all hover:scale-[1.01]`}>
                  <p className="text-xs font-mono font-bold">{r.role}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{r.access}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
