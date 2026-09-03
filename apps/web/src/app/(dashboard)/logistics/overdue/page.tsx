import { createClient } from "@/lib/supabase/server";
import { OverdueClient } from "@/components/logistics/overdue-client";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Overdue Deliveries Queue | CRM",
  description: "Fulfillment orders that have exceeded the allowed delivery duration threshold without status updates.",
};

export default async function OverduePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Load configured threshold hours
  const { data: thresholdData } = await supabase
    .from("platform_settings")
    .select("value")
    .eq("key", "overdue_delivery_threshold_hours")
    .single();

  const thresholdHours = parseInt(thresholdData?.value || "24", 10);

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  // Fetch orders with scheduled/transit status
  const { data: orders } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      total_amount,
      updated_at,
      created_at,
      shipping_address,
      logistics_partners (
        id,
        company_name,
        region,
        contact_phone
      ),
      customers (
        first_name,
        last_name,
        phone,
        state
      ),
      order_items (
        product_name,
        quantity
      )
    `)
    .in("status", ["CONFIRMED", "PACKED", "IN_TRANSIT"])
    .eq("country", currentCountry)
    .order("updated_at", { ascending: true });

  // Filter for overdue orders in memory using threshold hours
  const now = new Date();
  const overdueOrders = (orders as any[]).filter(order => {
    const updatedAt = new Date(order.updated_at || order.created_at);
    const diffHours = (now.getTime() - updatedAt.getTime()) / (1000 * 60 * 60);
    return diffHours >= thresholdHours;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Overdue Deliveries Alert Queue</h1>
        <p className="text-slate-500 mt-1">
          Fulfillment orders whose delivery status has remained unchanged for over <span className="font-semibold text-rose-500 dark:text-rose-400">{thresholdHours} hours</span>.
        </p>
      </div>

      <OverdueClient initialOrders={overdueOrders} thresholdHours={thresholdHours} />
    </div>
  );
}
