import { createClient } from "@/lib/supabase/server";
import { DriverAppClient } from "@/components/driver/driver-app-client";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { hasAccessToRoute, getDefaultRouteForRole } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Driver App | Mufasa Lab Logistics",
  description: "Mobile driver view for today's delivery run sheet, OTP verification, and NDR reporting.",
};

export default async function DriverPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('full_name, role, logistics_partner_id')
    .eq('id', user.id)
    .single();

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  const role = profile?.role || "Staff";

  if (!hasAccessToRoute(role, "/driver")) {
    redirect(getDefaultRouteForRole(role));
  }

  // Fetch orders assigned to this driver or active in driver's hub
  let query = supabase
    .from("orders")
    .select(`
      *,
      customers (
        first_name,
        last_name,
        phone
      )
    `)
    .in("status", ["ASSIGNED", "IN_TRANSIT"])
    .eq("country", currentCountry)
    .order("created_at", { ascending: false });

  if (profile?.logistics_partner_id) {
    query = query.eq("assigned_hub_id", profile.logistics_partner_id);
  }

  const { data: orders } = await query;

  return (
    <div className="p-4 bg-slate-50 dark:bg-slate-950 min-h-screen">
      <DriverAppClient 
        orders={orders || []} 
        driverName={profile?.full_name || 'Driver'} 
      />
    </div>
  );
}
