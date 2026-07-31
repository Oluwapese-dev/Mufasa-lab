import { createClient } from "@/lib/supabase/server";
import { Package, Truck, CheckCircle, AlertTriangle } from "lucide-react";
import { redirect } from "next/navigation";

export default async function HubDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // To implement this securely, we will normally fetch the hub_id from profiles:
  // const { data: profile } = await supabase.from('profiles').select('hub_id').eq('id', user.id).single();
  // const hubId = profile?.hub_id;
  // For demonstration, we assume we have a hub_id (valid UUID):
  const hubId = "00000000-0000-0000-0000-000000000101";

  // Fetch orders assigned to this hub
  const { data: orders, error } = await supabase
    .from("orders")
    .select("status")
    .eq("assigned_hub_id", hubId);

  const pendingCount = orders?.filter(o => o.status === 'ASSIGNED' || o.status === 'CONFIRMED').length || 0;
  const inTransitCount = orders?.filter(o => o.status === 'IN_TRANSIT').length || 0;
  const deliveredCount = orders?.filter(o => o.status === 'DELIVERED').length || 0;
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Hub Dashboard</h1>
        <p className="text-slate-500 mt-1">Manage orders and dispatch for your region.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-6 rounded-3xl border border-slate-200 dark:border-white/10 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pending Orders</p>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{pendingCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-6 rounded-3xl border border-slate-200 dark:border-white/10 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Truck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">In Transit</p>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{inTransitCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-6 rounded-3xl border border-slate-200 dark:border-white/10 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Delivered</p>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{deliveredCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-6 rounded-3xl border border-slate-200 dark:border-white/10 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Issues/Returns</p>
              <p className="text-3xl font-black text-slate-900 dark:text-white">0</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-8">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Recent Updates</h2>
        <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-8 rounded-3xl border border-slate-200 dark:border-white/10 shadow-lg text-center">
          <p className="text-slate-500 italic">No recent activity to show.</p>
        </div>
      </div>
    </div>
  );
}
