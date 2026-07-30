'use server'

import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"

export async function updateOrderStatus(orderId: string, status: string) {
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath("/orders")
  return { success: true }
}

export async function deleteOrder(orderId: string) {
  const { error } = await supabase
    .from("orders")
    .delete()
    .eq("id", orderId)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath("/orders")
  return { success: true }
}
