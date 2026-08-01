import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { StaffTableClient } from '@/components/staff/staff-table-client';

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

  if (!currentUserProfile || (currentUserProfile.role !== "SUPER_ADMIN" && currentUserProfile.role !== "ADMIN")) {
    redirect("/orders/today"); // Redirect non-admins away
  }

  const { data: staffMembers, error } = await supabase
    .from("staff_profiles")
    .select("*")
    .order("full_name", { ascending: true });

  if (error) {
    console.error("Error fetching staff profiles:", error);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Staff & Role Permissions</h2>
        <p className="text-sm text-slate-500">Manage team profiles, granular role-based access control (RBAC), and activity audits.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="glass-panel border-white/20">
            <CardHeader>
              <CardTitle>Team Directory</CardTitle>
            </CardHeader>
            <CardContent>
              <StaffTableClient initialStaff={staffMembers || []} />
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="glass-panel border-white/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-purple-500" /> System Roles Matrix
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { role: "SUPER_ADMIN", access: "Full system access & configs" },
                { role: "WAREHOUSE_MANAGER", access: "Inventory, transfers, shipments" },
                { role: "CALL_CENTER_AGENT", access: "Leads queue, call logs, CRM" },
                { role: "DELIVERY_DRIVER", access: "Mobile POD capture, route updates" },
                { role: "OPERATIONS_MANAGER", access: "View analytics, manage ops" },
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
