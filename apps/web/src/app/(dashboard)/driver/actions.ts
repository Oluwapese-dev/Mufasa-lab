"use server";

import { supabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export async function markDelivered(orderId: string) {
  if (orderId.startsWith('DEL-')) {
    return { error: "Cannot mark mock data as delivered. Please connect real Supabase." };
  }

  const { error } = await supabase
    .from('orders')
    .update({ status: 'DELIVERED' })
    .eq('id', orderId);

  if (error) {
    console.error("Error marking delivered:", error);
    return { error: error.message };
  }

  revalidatePath("/driver");
  return { success: true };
}

export async function reportIssue(orderId: string, issueText: string) {
  if (orderId.startsWith('DEL-')) {
    return { error: "Cannot report issue on mock data." };
  }

  // Assuming a basic implementation where we mark status as RETURNED or add a note
  // In a real app we'd likely add to an 'issues' table or add a note to the order
  const { error } = await supabase
    .from('orders')
    .update({ status: 'RETURNED' })
    .eq('id', orderId);

  if (error) {
    console.error("Error reporting issue:", error);
    return { error: error.message };
  }

  revalidatePath("/driver");
  return { success: true };
}
