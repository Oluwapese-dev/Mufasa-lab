import { createClient } from "@/lib/supabase/server";
import { ScheduledOrdersClient } from '@/components/orders/todays-order-table-client';
import { cookies } from "next/headers";

export const metadata = {
  title: 'Today | Orders | Mufasa CRM'
};


export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function TodaysOrdersPage() {
  const supabase = await createClient();

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  // We want to fetch orders that are SCHEDULED and their scheduled_date is today or earlier (overdue)
  const today = new Date();
  today.setHours(23, 59, 59, 999); // End of today

  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      total_amount,
      created_at,
      scheduled_date,
      follow_up_comment,
      shipping_address,
      customers (
        first_name,
        last_name,
        email,
        phone,
        whatsapp,
        state
      ),
      order_items (
        product_name,
        quantity,
        price
      )
    `)
    .eq('status', 'SCHEDULED')
    .eq('country', currentCountry)
    .lte('scheduled_date', today.toISOString())
    .order('scheduled_date', { ascending: true });

  if (error) {
    console.error("Error fetching today's scheduled orders:", error);
  }

  return <ScheduledOrdersClient initialOrders={orders || []} title="Today's Scheduled Follow-Ups" />;
}
