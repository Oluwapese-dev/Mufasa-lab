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
    
    // Temporarily strip category to avoid schema cache errors if the column is missing in DB
    const { category, ...insertData } = parsed;
    
    const supabase = await createClient();
    
    const { error } = await supabase
      .from("products")
      .insert([insertData])

    if (error) return { error: error.message }
    
    revalidatePath("/products")
    return { success: true }
  } catch (err: any) {
    return { error: err.message || 'Validation failed' }
  }
}

export async function updateProduct(id: string, data: Partial<z.infer<typeof productSchema>>) {
  // Temporarily strip category to avoid schema cache errors if the column is missing in DB
  const { category, ...updateData } = data;
  
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update(updateData)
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
