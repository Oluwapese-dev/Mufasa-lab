'use server'

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { productSchema } from "@mufasa/shared"
import { z } from "zod"

export async function addProduct(data: z.infer<typeof productSchema>) {
  try {
    const parsed = productSchema.parse(data)
    if (!parsed.sku || parsed.sku.trim() === '') {
      parsed.sku = `PRD-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    }
    
    const supabase = await createClient();
    
    const { error } = await supabase
      .from("products")
      .insert([parsed])

    if (error) return { error: error.message }
    
    revalidatePath("/products")
    return { success: true }
  } catch (err: any) {
    return { error: err.message || 'Validation failed' }
  }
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
