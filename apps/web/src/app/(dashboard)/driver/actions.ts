"use server";

import { revalidatePath } from "next/cache";
import { updateOrderStatus } from "@/app/(dashboard)/orders/actions";

export async function markDelivered(orderId: string) {
  if (orderId.startsWith('DEL-')) {
    return { error: "Cannot mark mock data as delivered. Please connect real Supabase." };
  }

  try {
    await updateOrderStatus(orderId, 'DELIVERED');
    revalidatePath("/driver");
    return { success: true };
  } catch (error: any) {
    console.error("Error marking delivered:", error);
    return { error: error.message || "Failed to mark delivered" };
  }
}

export async function reportIssue(orderId: string, issueReason: string) {
  if (orderId.startsWith('DEL-')) {
    return { error: "Cannot report issue on mock data." };
  }

  try {
    // In the future, we could also log the specific `issueReason` to an `order_notes` table here.
    // For now, we utilize the core inventory logic by marking it as RETURNED.
    await updateOrderStatus(orderId, 'RETURNED');
    revalidatePath("/driver");
    return { success: true };
  } catch (error: any) {
    console.error("Error reporting issue:", error);
    return { error: error.message || "Failed to report issue" };
  }
}
