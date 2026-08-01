'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function approveRemittance(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { error } = await supabase
    .from("hub_remittances")
    .update({ status: 'APPROVED' })
    .eq("id", id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/logistics/remittances");
  return { success: true };
}

export async function rejectRemittance(id: string, notes: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { error } = await supabase
    .from("hub_remittances")
    .update({ status: 'REJECTED', notes: notes || 'Rejected by HQ' })
    .eq("id", id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/logistics/remittances");
  return { success: true };
}
