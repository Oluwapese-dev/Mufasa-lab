'use server'

import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"
import { logisticsPartnerSchema } from "@mufasa/shared"
import { z } from "zod"

export async function addLogisticsPartner(data: z.infer<typeof logisticsPartnerSchema>) {
  const parsed = logisticsPartnerSchema.parse(data)
  
  const { error } = await supabase
    .from("logistics_partners")
    .insert([parsed])

  if (error) throw new Error(error.message)
  
  revalidatePath("/logistics")
  return { success: true }
}

export async function updateLogisticsPartnerStatus(id: string, status: string) {
  const { error } = await supabase
    .from("logistics_partners")
    .update({ status })
    .eq("id", id)

  if (error) throw new Error(error.message)
  
  revalidatePath("/logistics")
  return { success: true }
}

export async function deleteLogisticsPartner(id: string) {
  const { error } = await supabase
    .from("logistics_partners")
    .delete()
    .eq("id", id)

  if (error) throw new Error(error.message)
  
  revalidatePath("/logistics")
  return { success: true }
}
