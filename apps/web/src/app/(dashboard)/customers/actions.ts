'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export async function addCustomer(data: {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  address?: string;
  state?: string;
}) {
  const supabase = await createClient();
  const cookieStore = await cookies();
  const currentCountry = cookieStore.get("country")?.value || "Nigeria";

  const payload = { ...data, country: currentCountry };
  const { error } = await supabase.from('customers').insert(payload);
  if (error) {
    console.error("Error adding customer:", error);
    return { error: error.message };
  }
  revalidatePath('/customers');
  return { success: true };
}

export async function updateCustomer(id: string, data: {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  address?: string;
  state?: string;
}) {
  const supabase = await createClient();
  const { error } = await supabase.from('customers').update(data).eq('id', id);
  if (error) {
    console.error("Error updating customer:", error);
    return { error: error.message };
  }
  revalidatePath('/customers');
  return { success: true };
}

export async function deleteCustomer(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('customers').delete().eq('id', id);
  if (error) {
    console.error("Error deleting customer:", error);
    return { error: error.message };
  }
  revalidatePath('/customers');
  return { success: true };
}
