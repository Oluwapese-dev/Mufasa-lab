import { createClient } from "@/lib/supabase/server";
import { ScheduledOrdersClient } from '@/components/orders/todays-order-table-client';
import { cookies } from "next/headers";

export const metadata = {
  title: 'Tomorrow | Orders | Mufasa CRM'
};


export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function TomorrowsOrdersPage() {
  const supabase = await createClient();

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  // We want to fetch orders that are SCHEDULED and their scheduled_date is tomorrow
  const tomorrowStart = new Date();
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);
  tomorrowStart.setHours(0, 0, 0, 0); // Start of tomorrow
  
  const tomorrowEnd = new Date(tomorrowStart);
  tomorrowEnd.setHours(23, 59, 59, 999); // End of tomorrow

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
    .gte('scheduled_date', tomorrowStart.toISOString())
    .lte('scheduled_date', tomorrowEnd.toISOString())
    .order('scheduled_date', { ascending: true });

  if (error) {
    console.error("Error fetching tomorrow's scheduled orders:", error);
  }

  return <ScheduledOrdersClient initialOrders={orders || []} title="Tomorrow's Scheduled Follow-Ups" />;
}
