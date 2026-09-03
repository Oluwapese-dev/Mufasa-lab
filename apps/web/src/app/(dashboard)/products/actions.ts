'use server'

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { productSchema } from "@mufasa/shared"
import { cookies } from "next/headers"
import { z } from "zod"

export async function addProduct(data: z.infer<typeof productSchema>) {
  try {
    const parsed = productSchema.parse(data)
    if (!parsed.sku || parsed.sku.trim() === '') {
      parsed.sku = `PRD-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    }
    
    const supabase = await createClient();
    const cookieStore = await cookies();
    const currentCountry = cookieStore.get("country")?.value || "Nigeria";
    
    const { error } = await supabase
      .from("products")
      .insert([{ ...parsed, country: currentCountry }])

    if (error) return { error: error.message }
    
    revalidatePath("/products")
    return { success: true }
  } catch (err: any) {
    return { error: err.message || 'Validation failed' }
  }
}

export async function updateProduct(id: string, data: Partial<z.infer<typeof productSchema>>) {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("products")
      .update(data)
      .eq("id", id)

    if (error) return { error: error.message };
    
    revalidatePath("/products")
    return { success: true }
  } catch (err: any) {
    return { error: err.message || 'Failed to update product' };
  }
}

export async function deleteCategory(name: string) {
  try {
    const supabase = await createClient();
    
    // First, verify no products are attached to this category
    const { data: products, error: pError } = await supabase
      .from("products")
      .select("id")
      .eq("category", name)
      .limit(1);
      
    if (pError) return { error: pError.message };
    if (products && products.length > 0) {
      return { error: `Cannot delete category "${name}" because it is currently attached to one or more products.` };
    }

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("name", name);

    if (error) return { error: error.message };
    
    revalidatePath("/products");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || 'Failed to delete category' };
  }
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

export async function addType(name: string) {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("product_types")
      .insert([{ name }])

    if (error) return { error: error.message }
    
    revalidatePath("/products")
    return { success: true }
  } catch (err: any) {
    return { error: err.message || 'Validation failed' }
  }
}

export async function deleteType(name: string) {
  try {
    const supabase = await createClient();
    
    // First, verify no products are attached to this type
    const { data: products, error: pError } = await supabase
      .from("products")
      .select("id")
      .eq("type", name)
      .limit(1);
      
    if (pError) return { error: pError.message };
    if (products && products.length > 0) {
      return { error: `Cannot delete type "${name}" because it is currently attached to one or more products.` };
    }

    const { error } = await supabase
      .from("product_types")
      .delete()
      .eq("name", name);

    if (error) return { error: error.message };
    
    revalidatePath("/products");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || 'Failed to delete type' };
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
