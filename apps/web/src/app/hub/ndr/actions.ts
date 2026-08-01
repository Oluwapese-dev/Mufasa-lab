'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function rescheduleNDROrder(orderId: string, rescheduledDate: string, notes?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { error } = await supabase
    .from('orders')
    .update({
      status: 'IN_TRANSIT',
      rescheduled_date: rescheduledDate,
      ndr_notes: notes || null
    })
    .eq('id', orderId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/hub/ndr");
  revalidatePath("/hub/orders");
  return { success: true };
}

export async function returnToSender(orderId: string, reason?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { error } = await supabase
    .from('orders')
    .update({
      status: 'RETURNED',
      ndr_reason: reason || 'Max delivery attempts exceeded (Returned to HQ)'
    })
    .eq('id', orderId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/hub/ndr");
  revalidatePath("/hub/orders");
  return { success: true };
}
