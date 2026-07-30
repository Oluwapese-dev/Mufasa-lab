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

export async function addCategory(name: string) {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("categories")
      .insert([{ name }])

    if (error) return { error: error.message }
    
    revalidatePath("/products")
    return { success: true }
  } catch (err: any) {
    return { error: err.message || 'Validation failed' }
  }
}

export async function uploadProductImage(formData: FormData) {
  try {
    const file = formData.get("file") as File;
    if (!file) return { error: "No file provided" };

    const supabase = await createClient();
    
    // Create a unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('product-images')
      .upload(fileName, file);

    if (error) return { error: error.message };

    const { data: publicUrlData } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName);

    return { success: true, imageUrl: publicUrlData.publicUrl };
  } catch (err: any) {
    return { error: err.message || "Upload failed" };
  }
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
