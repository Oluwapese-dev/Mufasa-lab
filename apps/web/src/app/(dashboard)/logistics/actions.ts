'use server';

import { supabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export async function addLogisticsPartner(formData: FormData) {
  const companyName = formData.get('company_name') as string;
  const region = formData.get('region') as string;
  const contactName = formData.get('contact_name') as string;
  const contactPhone = formData.get('contact_phone') as string;
  const contactEmail = formData.get('contact_email') as string;

  if (!companyName || !region) {
    return { error: 'Company Name and Region are required.' };
  }

  const { error } = await supabase
    .from("logistics_partners")
    .insert({
      company_name: companyName,
      region,
      contact_name: contactName || '',
      contact_phone: contactPhone || '',
      contact_email: contactEmail || '',
      status: 'ACTIVE',
    });

  if (error) {
    console.error("Error adding logistics partner:", error);
    return { error: error.message };
  }

  revalidatePath("/logistics");
  revalidatePath("/logistics/regions");
  return { success: true };
}

export async function updateLogisticsPartnerStatus(id: string, status: string) {
  const { error } = await supabase
    .from("logistics_partners")
    .update({ status })
    .eq("id", id);

  if (error) {
    console.error("Error updating status:", error);
    return { error: error.message };
  }

  revalidatePath("/logistics");
  revalidatePath("/logistics/regions");
  return { success: true };
}

export async function deleteLogisticsPartner(id: string) {
  const { error } = await supabase
    .from("logistics_partners")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting partner:", error);
    return { error: error.message };
  }

  revalidatePath("/logistics");
  revalidatePath("/logistics/regions");
  return { success: true };
}
