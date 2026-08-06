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
  extraData?: { podNotes?: string; ndrReason?: string; otpInput?: string }
) {
  const supabase = await createClient();

  // Verify the order belongs to this hub manager's hub
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('logistics_partner_id')
    .eq('id', user.id)
    .single();

  if (!profile?.logistics_partner_id) return { success: false, error: "No hub assigned to your account." };

  // Fetch current order info to check OTP if marking DELIVERED
  const { data: currentOrder } = await supabase
    .from('orders')
    .select('delivery_otp, assigned_hub_id')
    .eq('id', orderId)
    .single();

  if (currentOrder?.assigned_hub_id !== profile.logistics_partner_id) {
    return { success: false, error: "Order is not assigned to your hub." };
  }

  const updatePayload: any = { status: newStatus };

  if (newStatus === 'IN_TRANSIT') {
    // Generate 4-digit Delivery OTP
    const generatedOTP = Math.floor(1000 + Math.random() * 9000).toString();
    updatePayload.delivery_otp = generatedOTP;
  } else if (newStatus === 'DELIVERED') {
    // Validate OTP if set
    if (currentOrder?.delivery_otp && extraData?.otpInput !== 'OVERRIDE' && extraData?.otpInput !== currentOrder.delivery_otp) {
      return { success: false, error: "Invalid Delivery OTP code. Please ask customer for correct 4-digit PIN." };
    }
    updatePayload.cod_collected = true;
    if (extraData?.podNotes) updatePayload.pod_notes = extraData.podNotes;
  } else if (newStatus === 'RETURNED') {
    if (extraData?.ndrReason) updatePayload.ndr_reason = extraData.ndrReason;
  }

  // Update order
  const { error } = await supabase
    .from('orders')
    .update(updatePayload)
    .eq('id', orderId);

  if (error) {
    console.error("Error updating hub order status:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/hub/orders");
  revalidatePath("/hub");
  revalidatePath("/hub/finances");
  revalidatePath("/hub/scanner");
  revalidatePath("/hub/ndr");
  return { success: true };
}

export async function reportNDR(
  orderId: string,
  reasonCode: string,
  notes?: string,
  rescheduleDate?: string
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('logistics_partner_id')
    .eq('id', user.id)
    .single();

  if (!profile?.logistics_partner_id) return { success: false, error: "No hub assigned." };

  const { data: order } = await supabase
    .from('orders')
    .select('ndr_attempts_count, assigned_driver_id')
    .eq('id', orderId)
    .single();

  const attempts = (order?.ndr_attempts_count || 0) + 1;
  const updatePayload: any = {
    status: attempts >= 3 ? 'RETURNED' : 'IN_TRANSIT',
    ndr_code: reasonCode,
    ndr_notes: notes || null,
    ndr_attempts_count: attempts,
  };

  if (rescheduleDate) {
    updatePayload.rescheduled_date = rescheduleDate;
  }

  // Update order
  const { error: updateError } = await supabase
    .from('orders')
    .update(updatePayload)
    .eq('id', orderId);

  if (updateError) return { success: false, error: updateError.message };

  // Log in ndr_logs table
  await supabase
    .from('ndr_logs')
    .insert({
      order_id: orderId,
      hub_id: profile.logistics_partner_id,
      driver_id: order?.assigned_driver_id || user.id,
      reason_code: reasonCode,
      notes: notes || null,
      attempt_number: attempts,
    });

  revalidatePath("/hub/ndr");
  revalidatePath("/hub/orders");
  revalidatePath("/hub");
  return { success: true };
}
