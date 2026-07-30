'use server'

import { revalidatePath } from "next/cache"

export async function saveSettings(formData: FormData) {
  // Simulate network delay and saving to a database
  await new Promise(resolve => setTimeout(resolve, 800));
  
  revalidatePath("/settings")
  return { success: true }
}
