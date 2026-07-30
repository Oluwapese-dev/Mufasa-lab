'use server'

import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"

export async function confirmOrder(orderId: string) {
  const { error } = await supabase
    .from("orders")
    .update({ status: 'CONFIRMED' })
    .eq("id", orderId)

  if (error) throw new Error(error.message)
  
  revalidatePath("/call-center")
  revalidatePath("/orders")
  return { success: true }
}

export async function markOrderCancelled(orderId: string, reason: string) {
  // In a real app we might save the cancellation reason to a notes field
  const { error } = await supabase
    .from("orders")
    .update({ status: 'CANCELLED' })
    .eq("id", orderId)

  if (error) throw new Error(error.message)
  
  revalidatePath("/call-center")
  revalidatePath("/orders")
  return { success: true }
}
