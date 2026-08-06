'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function submitRemittance(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { success: false, error: "Unauthorized" };

  const { data: profile } = await supabase
    .from('staff_profiles')
    .select('logistics_partner_id')
    .eq('id', user.id)
    .single();

  if (!profile?.logistics_partner_id) return { success: false, error: "No hub assigned to account." };

  const amount = parseFloat(formData.get('amount') as string);
  const bankReference = (formData.get('bankReference') as string || '').trim();
  const notes = (formData.get('notes') as string || '').trim();

  if (!amount || amount <= 0 || !bankReference) {
    return { success: false, error: "Valid amount and bank reference are required." };
  }

  const { error } = await supabase
    .from('hub_remittances')
    .insert({
      hub_id: profile.logistics_partner_id,
      amount,
      bank_reference: bankReference,
      notes: notes || null,
      status: 'PENDING'
    });

  if (error) {
    console.error("Error submitting remittance:", error);
    return { success: false, error: error.message };
  }

  revalidatePath("/hub/finances");
  revalidatePath("/hub");
  return { success: true };
}
