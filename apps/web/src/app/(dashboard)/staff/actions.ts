'use server'

import { supabase } from "@/lib/supabase"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { staffProfileSchema } from "@mufasa/shared"

export async function addStaffMember(data: z.infer<typeof staffProfileSchema>) {
  const parsed = staffProfileSchema.parse(data)

  const { error } = await supabase
    .from("staff_profiles")
    .insert([{
      full_name: parsed.full_name,
      role: parsed.role,
      email: parsed.email,
      phone: parsed.phone,
      department: parsed.department,
    }])

  if (error) throw new Error(error.message)
  
  revalidatePath("/staff")
  return { success: true }
}

export async function updateStaffRole(staffId: string, role: string) {
  const { error } = await supabase
    .from("staff_profiles")
    .update({ role })
    .eq("id", staffId)

  if (error) throw new Error(error.message)
  
  revalidatePath("/staff")
  return { success: true }
}

export async function deleteStaffMember(staffId: string) {
  const { error } = await supabase
    .from("staff_profiles")
    .delete()
    .eq("id", staffId)

  if (error) throw new Error(error.message)
  
  revalidatePath("/staff")
  return { success: true }
}
