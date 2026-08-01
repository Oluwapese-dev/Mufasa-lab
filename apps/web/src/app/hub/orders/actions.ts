'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * Allows a Hub Manager to update the status of an order assigned to their hub.
 * Valid transitions:
 *   CONFIRMED → PACKED
 *   PACKED    → IN_TRANSIT  (manual, if no driver assigned)
 *   IN_TRANSIT → DELIVERED
 *   CONFIRMED | PACKED | IN_TRANSIT → RETURNED
 */
export async function updateHubOrderStatus(
  orderId: string, 
  newStatus: string,
  extraData?: { podNotes?: string; ndrReason?: string }
) {
  const supabase = await createClient();

  // Verify the order belongs to this hub manager's hub
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('hub_id')
    .eq('id', user.id)
    .single();

  if (!profile?.hub_id) return { success: false, error: "No hub assigned to your account." };

  const updatePayload: any = { status: newStatus };
  if (newStatus === 'DELIVERED') {
    updatePayload.cod_collected = true;
    if (extraData?.podNotes) updatePayload.pod_notes = extraData.podNotes;
  } else if (newStatus === 'RETURNED') {
    if (extraData?.ndrReason) updatePayload.ndr_reason = extraData.ndrReason;
  }

  // Only update orders that belong to this hub
  const { error } = await supabase
    .from('orders')
    .update(updatePayload)
    .eq('id', orderId)
    .eq('assigned_hub_id', profile.hub_id);

  if (error) {
    console.error("Error updating hub order status:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/hub/orders");
  revalidatePath("/hub");
  revalidatePath("/hub/finances");
  return { success: true };
}
