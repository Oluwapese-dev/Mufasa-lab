'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function addLocation(name: string) {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("locations")
      .insert([{ name }]);

    if (error) return { error: error.message };
    
    revalidatePath("/logistics");
    revalidatePath("/logistics/regions");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || 'Validation failed' };
  }
}

export async function deleteLocation(name: string) {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("locations")
      .delete()
      .eq("name", name);

    if (error) return { error: error.message };
    
    revalidatePath("/logistics");
    revalidatePath("/logistics/regions");
    return { success: true };
  } catch (err: any) {
    return { error: err.message || 'Failed to delete location' };
  }
}

export async function addLogisticsPartner(dataOrFormData: any) {
  let companyName = '';
  let region = '';
  let contactName = '';
  let contactPhone = '';
  let contactEmail = '';
  let coveredLocations: string[] = [];

  if (typeof dataOrFormData?.get === 'function') {
    // Handling FormData
    companyName = dataOrFormData.get('company_name') as string;
    region = dataOrFormData.get('region') as string;
    contactName = dataOrFormData.get('contact_name') as string || '';
    contactPhone = dataOrFormData.get('contact_phone') as string || '';
    contactEmail = dataOrFormData.get('contact_email') as string || '';
    const locationsRaw = dataOrFormData.get('covered_locations');
    if (locationsRaw) {
      try { coveredLocations = JSON.parse(locationsRaw as string); } catch(e) {}
    }
  } else if (typeof dataOrFormData === 'object' && dataOrFormData !== null) {
    // Handling JS Object
    companyName = dataOrFormData.company_name || '';
    region = dataOrFormData.region || '';
    contactName = dataOrFormData.contact_name || '';
    contactPhone = dataOrFormData.contact_phone || '';
    contactEmail = dataOrFormData.contact_email || '';
    coveredLocations = dataOrFormData.covered_locations || [];
  }

  if (!companyName || !region) {
    return { error: 'Company Name and Region are required.' };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("logistics_partners")
    .insert({
      company_name: companyName,
      region,
      contact_name: contactName,
      contact_phone: contactPhone,
      contact_email: contactEmail,
      covered_locations: coveredLocations,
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
  const supabase = await createClient();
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

export async function editLogisticsPartner(id: string, dataOrFormData: any) {
  let companyName = '';
  let region = '';
  let contactName = '';
  let contactPhone = '';
  let contactEmail = '';
  let coveredLocations: string[] = [];

  if (typeof dataOrFormData?.get === 'function') {
    companyName = dataOrFormData.get('company_name') as string;
    region = dataOrFormData.get('region') as string;
    contactName = dataOrFormData.get('contact_name') as string || '';
    contactPhone = dataOrFormData.get('contact_phone') as string || '';
    contactEmail = dataOrFormData.get('contact_email') as string || '';
    const locationsRaw = dataOrFormData.get('covered_locations');
    if (locationsRaw) {
      try { coveredLocations = JSON.parse(locationsRaw as string); } catch(e) {}
    }
  } else if (typeof dataOrFormData === 'object' && dataOrFormData !== null) {
    companyName = dataOrFormData.company_name || '';
    region = dataOrFormData.region || '';
    contactName = dataOrFormData.contact_name || '';
    contactPhone = dataOrFormData.contact_phone || '';
    contactEmail = dataOrFormData.contact_email || '';
    coveredLocations = dataOrFormData.covered_locations || [];
  }

  if (!companyName || !region) {
    return { error: 'Company Name and Region are required.' };
  }

  const supabase = await createClient();
  
  const { error } = await supabase
    .from("logistics_partners")
    .update({
      company_name: companyName,
      region,
      contact_name: contactName,
      contact_phone: contactPhone,
      contact_email: contactEmail,
      covered_locations: coveredLocations,
    })
    .eq("id", id);

  if (error) {
    console.error("Error editing logistics partner:", error);
    return { error: error.message };
  }

  revalidatePath("/logistics");
  revalidatePath("/logistics/regions");
  return { success: true };
}

export async function deleteLogisticsPartner(id: string) {
  const supabase = await createClient();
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
