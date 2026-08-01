'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function markCommissionPaid(agentId: string, amount: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const { error } = await supabase
    .from("agent_commissions")
    .update({ status: 'PAID' })
    .eq("agent_id", agentId)
    .eq("status", 'PENDING');

  if (error) return { success: false, error: error.message };

  revalidatePath("/staff/commissions");
  return { success: true };
}
