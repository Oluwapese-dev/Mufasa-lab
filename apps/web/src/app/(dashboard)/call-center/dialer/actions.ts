'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function logCallAttempt(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const leadId = (formData.get('leadId') as string) || null;
  const orderId = (formData.get('orderId') as string) || null;
  const disposition = formData.get('disposition') as string;
  const durationSeconds = parseInt(formData.get('durationSeconds') as string || '0', 10);
  const notes = (formData.get('notes') as string || '').trim();

  if (!disposition) return { success: false, error: "Disposition tag is required." };

  const { error } = await supabase
    .from('call_logs')
    .insert({
      agent_id: user.id,
      lead_id: leadId,
      order_id: orderId,
      disposition,
      duration_seconds: durationSeconds,
      notes: notes || null
    });

  if (error) return { success: false, error: error.message };

  revalidatePath("/call-center/dialer");
  revalidatePath("/call-center");
  return { success: true };
}
