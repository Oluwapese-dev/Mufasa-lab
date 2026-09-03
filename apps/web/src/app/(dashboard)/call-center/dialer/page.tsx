import { createClient } from "@/lib/supabase/server";
import { DialerClient } from "@/components/call-center/dialer-client";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "WebRTC Click-to-Call Dialer | Call Center CRM",
  description: "Interactive browser auto-dialer for lead confirmation and call logs.",
};

export default async function DialerPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  // Fetch pending leads for auto-dialer queue
  const { data: leads } = await supabase
    .from("leads")
    .select("id, customer_name, phone, status, created_at")
    .eq("country", currentCountry)
    .order("created_at", { ascending: false })
    .limit(20);

  // Fetch recent call logs
  const { data: callLogs } = await supabase
    .from("call_logs")
    .select("id, lead_id, order_id, disposition, duration_seconds, notes, created_at")
    .eq("country", currentCountry)
    .order("created_at", { ascending: false })
    .limit(10);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Call Center WebRTC Dialer</h1>
        <p className="text-slate-500 mt-1">1-Click lead confirmation dialer, call disposition tags, and automated call duration logger.</p>
      </div>

      <DialerClient 
        pendingLeads={leads || []} 
        recentLogs={callLogs || []} 
      />
    </div>
  );
}
