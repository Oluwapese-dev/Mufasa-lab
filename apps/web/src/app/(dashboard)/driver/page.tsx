import { createClient } from "@/lib/supabase/server";
import { DriverClient } from "./driver-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Deliveries | Mufasa Lab",
  description: "Driver delivery dashboard",
};

export default async function DriverPage() {
  const supabase = await createClient();

  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      id, 
      total_amount, 
      status, 
      shipping_address, 
      customers(first_name, last_name, phone, whatsapp),
      order_items(product_name, quantity, price)
    `)
    .in('status', ['IN_TRANSIT', 'ASSIGNED', 'CONFIRMED', 'DELIVERED', 'RETURNED'])
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching deliveries:", error);
  }

  const initialOrders = orders || [];

  return (
    <div className="h-[calc(100vh-4rem)] md:h-full w-full mx-auto border-x border-slate-200 dark:border-white/10 shadow-xl shadow-slate-200/20 dark:shadow-none bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <DriverClient initialOrders={initialOrders} />
    </div>
  );
}
