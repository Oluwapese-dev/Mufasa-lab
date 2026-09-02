import { createClient } from "@/lib/supabase/server";
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { cookies } from "next/headers";
import { OrderTableClient } from '@/components/orders/order-table-client';

export const metadata = {
  title: 'Orders | Mufasa CRM'
};


export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function OrdersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Use service role key to fetch orders so that RLS doesn't block related tables like call_reps
  const supabaseAdmin = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  let query = supabaseAdmin
    .from("orders")
    .select(`
      id,
      status,
      total_amount,
      created_at,
      shipping_address,
      assigned_hub_id,
      driver_id,
      assigned_call_rep_id,
      cancel_reason,
      scheduled_date,
      follow_up_comment,
      logistics_partners (
        company_name,
        region
      ),
      call_reps (
        name
      ),
      driver:staff_profiles!driver_id (
        full_name
      ),
      customers (
        first_name,
        last_name,
        email,
        phone,
        state,
        address
      ),
      order_items (
        product_name,
        quantity,
        price
      )
      )
    `)
    .eq('country', currentCountry);

  if (user) {
    const { data: profile } = await supabase.from('staff_profiles').select('role, logistics_partner_id').eq('id', user.id).single();
    if (profile) {
      const role = profile.role || 'CALL_CENTER_AGENT';
      const allAccessRoles = ['SUPER_ADMIN', 'SALES_MANAGER', 'CALL_CENTER_SUPERVISOR', 'LOGISTICS_COORDINATOR'];
      
      if (!allAccessRoles.includes(role)) {
        if (role === 'CALL_CENTER_AGENT') {
          const { data: callRep } = await supabase.from('call_reps').select('id').eq('auth_user_id', user.id).single();
          if (callRep) {
            query = query.eq('assigned_call_rep_id', callRep.id);
          } else {
            // If agent doesn't have a call rep profile, return no orders
            query = query.eq('id', '00000000-0000-0000-0000-000000000000'); 
          }
        } else if (role === 'DRIVER') {
          query = query.eq('driver_id', user.id);
        } else if (role === 'PARTNER_USER' && profile.logistics_partner_id) {
          query = query.eq('assigned_hub_id', profile.logistics_partner_id);
        } else {
          // Unknown restricted role gets nothing
          query = query.eq('id', '00000000-0000-0000-0000-000000000000');
        }
      }
    }
  }

  const { data: orders, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching orders:", error);
  }

  return <OrderTableClient initialOrders={orders || []} />;
}
