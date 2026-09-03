import { createClient } from "@/lib/supabase/server";
import { AbandonedOrdersClient } from "./abandoned-orders-client";
import { cookies } from "next/headers";

export const metadata = {
  title: 'Abandoned Orders | Call Center | Mufasa CRM'
};


export const dynamic = 'force-dynamic';

export default async function AbandonedOrdersPage() {
  const supabase = await createClient();

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  // Fetch settings to get threshold
  const { data: settingsData } = await supabase
    .from("platform_settings")
    .select("key, value")
    .eq("key", "abandoned_orders_threshold_hours")
    .single();

  const thresholdHours = parseInt(settingsData?.value || "24", 10);
  
  // Calculate threshold date
  const thresholdDate = new Date();
  thresholdDate.setHours(thresholdDate.getHours() - thresholdHours);

  // Fetch abandoned orders: status NEW and created before the threshold date
  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      total_amount,
      shipping_address,
      customer_id,
      created_at,
      customers (
        first_name,
        last_name,
        phone,
        whatsapp,
        email
      ),
      order_items (
        product_name,
        quantity,
        price
      )
    `)
    .eq("status", "NEW")
    .eq("country", currentCountry)
    .lt("created_at", thresholdDate.toISOString())
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching abandoned orders:", error);
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Abandoned Orders</h2>
      </div>
      <p className="text-muted-foreground">
        Orders that have been untouched for more than {thresholdHours} hours.
      </p>

      <AbandonedOrdersClient initialOrders={orders || []} thresholdHours={thresholdHours} />
    </div>
  );
}
