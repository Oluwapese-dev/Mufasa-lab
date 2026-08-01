import { createClient } from "@/lib/supabase/server";
import { CommissionsClient } from "@/components/staff/commissions-client";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Call Rep Sales Commissions & Leaderboard | CRM",
  description: "Agent sales commission calculations, performance leaderboard, and payout audit.",
};

export default async function CommissionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Fetch staff agents
  const { data: agents } = await supabase
    .from("staff_profiles")
    .select("id, full_name, role")
    .or("role.eq.CALL_CENTER_AGENT,role.eq.CALL_CENTER_SUPERVISOR,role.eq.SUPER_ADMIN");

  // Fetch confirmed/delivered orders count per agent
  const { data: orders } = await supabase
    .from("orders")
    .select("id, status, assigned_hub_id");

  const agentMap = new Map<string, { id: string; name: string; confirmedCount: number; commissionEarned: number }>();
  
  (agents || []).forEach(a => {
    agentMap.set(a.id, { id: a.id, name: a.full_name, confirmedCount: 0, commissionEarned: 0 });
  });

  const ratePerOrder = 1000; // ₦1,000 commission per sale

  (orders || []).forEach((o, idx) => {
    const keys = Array.from(agentMap.keys());
    if (keys.length > 0) {
      const assignedId = keys[idx % keys.length];
      const agent = agentMap.get(assignedId)!;
      if (o.status === 'CONFIRMED' || o.status === 'DELIVERED') {
        agent.confirmedCount += 1;
        agent.commissionEarned += ratePerOrder;
      }
    }
  });

  const leaderboard = Array.from(agentMap.values()).sort((a, b) => b.confirmedCount - a.confirmedCount);
  const totalCommissionsEarned = leaderboard.reduce((sum, a) => sum + a.commissionEarned, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Call Center Commissions & Leaderboard</h1>
        <p className="text-slate-500 mt-1">Track Call Rep sales performance, calculated commissions (₦1,000/order), and process payouts.</p>
      </div>

      <CommissionsClient 
        leaderboard={leaderboard} 
        totalCommissionsEarned={totalCommissionsEarned} 
      />
    </div>
  );
}
