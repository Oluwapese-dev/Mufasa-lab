import { createClient } from "@/lib/supabase/server";
import { Package, Truck, CheckCircle, AlertTriangle, MapPin, Building2 } from "lucide-react";
import { redirect } from "next/navigation";

export default async function HubDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('logistics_partner_id, full_name')
    .eq('id', user.id)
    .single();
    
  const hubId = profile?.logistics_partner_id || "00000000-0000-0000-0000-000000000000";

  // Fetch the hub's own details
  const { data: hubDetails } = await supabase
    .from('logistics_partners')
    .select('company_name, region, covered_locations')
    .eq('id', hubId)
    .single();

  // Fetch orders assigned to this hub
  const { data: orders } = await supabase
    .from("orders")
    .select("status")
    .eq("assigned_hub_id", hubId);

  const pendingCount = orders?.filter(o => o.status === 'ASSIGNED' || o.status === 'CONFIRMED').length || 0;
  const inTransitCount = orders?.filter(o => o.status === 'IN_TRANSIT').length || 0;
  const deliveredCount = orders?.filter(o => o.status === 'DELIVERED').length || 0;
  
  return (
    <div className="space-y-6">
      {/* Hub Identity Banner */}
      <div className="bg-gradient-to-r from-blue-600/90 via-indigo-600/90 to-blue-700/90 backdrop-blur-md p-6 rounded-3xl border border-blue-400/20 shadow-xl shadow-blue-500/10">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-2xl shadow-inner">
            🏭
          </div>
          <div>
            <p className="text-blue-200 text-xs font-mono font-semibold uppercase tracking-widest mb-1">Regional Fulfillment Hub</p>
            <h1 className="text-2xl font-black text-white">{hubDetails?.company_name || "Your Hub"}</h1>
            <div className="flex items-center gap-4 mt-1.5">
              <span className="flex items-center gap-1 text-blue-100 text-xs font-semibold">
                <MapPin className="h-3.5 w-3.5" /> {hubDetails?.region || "Region not set"}
              </span>
              {hubDetails?.covered_locations && hubDetails.covered_locations.length > 0 && (
                <span className="flex items-center gap-1 text-blue-100 text-xs">
                  <Building2 className="h-3.5 w-3.5" />
                  Covers: {hubDetails.covered_locations.join(', ')}
                </span>
              )}
            </div>
          </div>
        </div>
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
