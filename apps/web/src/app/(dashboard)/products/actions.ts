'use server'

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { productSchema } from "@mufasa/shared"
import { z } from "zod"

export async function addProduct(data: z.infer<typeof productSchema>) {
  const parsed = productSchema.parse(data)
  const supabase = await createClient();
  
  const { error } = await supabase
    .from("products")
    .insert([parsed])

  if (error) throw new Error(error.message)
  
  revalidatePath("/products")
  return { success: true }
}

export async function updateProduct(id: string, data: Partial<z.infer<typeof productSchema>>) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update(data)
    .eq("id", id)

  if (error) throw new Error(error.message)
  
  revalidatePath("/products")
  return { success: true }
}

export async function deleteProduct(id: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)

  if (error) throw new Error(error.message)
  
  revalidatePath("/products")
  return { success: true }
}
