import { createClient } from "@/lib/supabase/server";
import { CallCenterClient } from '@/components/call-center/call-center-client';
import { cookies } from "next/headers";

export const metadata = {
  title: 'Call Center | Mufasa CRM'
};


export const dynamic = 'force-dynamic';

export default async function CallCenterPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  let query = supabase
    .from("orders")
    .select(`
      id,
      status,
      total_amount,
      shipping_address,
      customer_id,
      assigned_call_rep_id,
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
      ),
      cancel_reason,
      scheduled_date,
      follow_up_comment
    `)
    .eq("status", "NEW")
    .eq("country", currentCountry);

  if (user) {
    const { data: profile } = await supabase.from('staff_profiles').select('role').eq('id', user.id).single();
    if (profile) {
      const role = profile.role || 'CALL_CENTER_AGENT';
      const allAccessRoles = ['SUPER_ADMIN', 'SALES_MANAGER', 'CALL_CENTER_SUPERVISOR', 'LOGISTICS_COORDINATOR'];
      
      if (!allAccessRoles.includes(role)) {
        if (role === 'CALL_CENTER_AGENT') {
          const { data: callRep } = await supabase.from('call_reps').select('id').eq('auth_user_id', user.id).single();
          if (callRep) {
            query = query.eq('assigned_call_rep_id', callRep.id);
          } else {
            // Return no orders if they aren't fully set up as a call rep
            query = query.eq('id', '00000000-0000-0000-0000-000000000000'); 
          }
        } else {
          // Other roles (e.g. Driver) shouldn't see call center queue
          query = query.eq('id', '00000000-0000-0000-0000-000000000000');
        }
      }
    }
  }

  const { data: pendingOrders, error } = await query.order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching pending orders:", error);
  }

  const leads = pendingOrders || [];

  return (
    <CallCenterClient pendingOrders={leads} />
  );
}
