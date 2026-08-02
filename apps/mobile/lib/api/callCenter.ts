import { supabase } from '../supabase';

export interface OrderItem {
  id?: string;
  product_name: string;
  quantity: number;
  price?: number;
}

export interface Customer {
  id?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  state?: string;
  address?: string;
}

export interface CallLeadOrder {
  id: string;
  status: 'NEW' | 'CONFIRMED' | 'SCHEDULED' | 'CANCELLED' | 'IN_TRANSIT' | 'DELIVERED';
  total_amount: number;
  shipping_address?: string;
  customer_id?: string;
  customers?: Customer;
  order_items?: OrderItem[];
  cancel_reason?: string;
  scheduled_date?: string;
  follow_up_comment?: string;
  created_at?: string;
  assigned_hub_id?: string;
}

export function isStateMatching(stateA?: string, stateB?: string): boolean {
  if (!stateA || !stateB) return false;
  
  const normA = stateA.toLowerCase().trim();
  const normB = stateB.toLowerCase().trim();

  if (normA === normB) return true;

  // Handle FCT / Abuja aliases seamlessly
  const fctAliases = ['fct', 'abuja', 'fct, abuja', 'fct,abuja', 'fct - abuja', 'federal capital territory'];
  const isA_FCT = fctAliases.some(alias => normA.includes(alias));
  const isB_FCT = fctAliases.some(alias => normB.includes(alias));
  if (isA_FCT && isB_FCT) return true;

  // General substring / partial inclusion check (e.g. "Lagos State" vs "Lagos")
  const cleanA = normA.replace(/state|region|area|,|-/g, '').trim();
  const cleanB = normB.replace(/state|region|area|,|-/g, '').trim();

  if (cleanA.length > 0 && cleanB.length > 0) {
    if (cleanA.includes(cleanB) || cleanB.includes(cleanA)) return true;
  }

  return false;
}

export function formatPhoneWithCountryCode(phone?: string): string {
  if (!phone) return '';
  let clean = phone.replace(/[^0-9]/g, '');
  if (clean.startsWith('0')) {
    clean = '234' + clean.slice(1);
  } else if (clean.length === 10 && !clean.startsWith('234')) {
    clean = '234' + clean;
  }
  return `+${clean}`;
}

export async function fetchPendingOrders(filterStatus: string = 'NEW'): Promise<CallLeadOrder[]> {
  let query = supabase
    .from('orders')
    .select(`
      id,
      status,
      total_amount,
      shipping_address,
      customer_id,
      created_at,
      cancel_reason,
      scheduled_date,
      follow_up_comment,
      assigned_hub_id,
      customers (
        id,
        first_name,
        last_name,
        phone,
        whatsapp,
        email,
        address
      ),
      order_items (
        id,
        product_name,
        quantity,
        price
      )
    `)
    .order('created_at', { ascending: false });

  if (filterStatus === 'ALL') {
    query = query.in('status', ['NEW', 'SCHEDULED', 'CONFIRMED']);
  } else {
    query = query.eq('status', filterStatus);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error fetching call center orders:', error);
    throw error;
  }

  return (data as any) || [];
}

export async function fetchCallCenterStats() {
  try {
    const { data: newOrders } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'NEW');

    const { data: scheduledOrders } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'SCHEDULED');

    const { data: confirmedOrders } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'CONFIRMED');

    return {
      newCount: newOrders?.length || 0,
      scheduledCount: scheduledOrders?.length || 0,
      confirmedCount: confirmedOrders?.length || 0,
    };
  } catch (err) {
    console.log('Error fetching stats:', err);
    return { newCount: 0, scheduledCount: 0, confirmedCount: 0 };
  }
}

export async function confirmOrderMobile(orderId: string): Promise<{
  success: boolean;
  hubAssigned: boolean;
  hubName: string | null;
}> {
  // 1. Fetch order customer details to determine state
  const { data: order, error: orderFetchError } = await supabase
    .from('orders')
    .select(`
      id,
      shipping_address,
      status,
      customers (
        id
      ),
      order_items (
        product_name,
        quantity
      )
    `)
    .eq('id', orderId)
    .single();

  if (orderFetchError || !order) {
    throw new Error(orderFetchError?.message || 'Could not find order.');
  }

  // 2. Fetch active logistics partner hubs
  const { data: partners } = await supabase
    .from('logistics_partners')
    .select('id, company_name, covered_locations, status')
    .eq('status', 'ACTIVE');

  let assignedHubId: string | null = null;
  let assignedHubName: string | null = null;

  if (partners && partners.length > 0) {
    // Check shipping address or state against covered locations
    const addressStr = order.shipping_address || '';
    const matchingPartners = partners.filter(p => {
      if (!p.covered_locations || !Array.isArray(p.covered_locations)) return false;
      return p.covered_locations.some((loc: string) => isStateMatching(loc, addressStr));
    });

    if (matchingPartners.length > 0) {
      const selected = matchingPartners[Math.floor(Math.random() * matchingPartners.length)];
      assignedHubId = selected.id;
      assignedHubName = selected.company_name;
    } else {
      // Default to first active hub if specific location not matched
      assignedHubId = partners[0].id;
      assignedHubName = partners[0].company_name;
    }
  }

  // 3. Update Order status
  const updateData: any = { status: 'CONFIRMED' };
  if (assignedHubId) {
    updateData.assigned_hub_id = assignedHubId;
    updateData.logistics_partner_id = assignedHubId;
  }

  const { error: updateError } = await supabase
    .from('orders')
    .update(updateData)
    .eq('id', orderId);

  if (updateError) throw updateError;

  // 4. Update Stock
  const orderItems = order.order_items as any[];
  if (orderItems && Array.isArray(orderItems)) {
    for (const item of orderItems) {
      if (!item.product_name || !item.quantity) continue;
      const { data: product } = await supabase
        .from('products')
        .select('id, stock_quantity')
        .eq('name', item.product_name)
        .single();

      if (product) {
        const newStock = Math.max(0, product.stock_quantity - item.quantity);
        await supabase.from('products').update({ stock_quantity: newStock }).eq('id', product.id);
        await supabase.from('inventory_movements').insert({
          product_id: product.id,
          quantity: item.quantity,
          type: 'OUTBOUND',
          location: assignedHubName ? `${assignedHubName} (Hub Fulfillment)` : 'Hub Fulfillment',
          reference: `Mobile Order ${orderId.slice(0, 8)} CONFIRMED`,
        });
      }
    }
  }

  return {
    success: true,
    hubAssigned: !!assignedHubId,
    hubName: assignedHubName,
  };
}

export async function scheduleOrderMobile(orderId: string, scheduledDate: string, comment: string) {
  const { error } = await supabase
    .from('orders')
    .update({
      status: 'SCHEDULED',
      scheduled_date: scheduledDate,
      follow_up_comment: comment,
    })
    .eq('id', orderId);

  if (error) throw error;
  return { success: true };
}

export async function markOrderCancelledMobile(orderId: string, reason: string) {
  const { error } = await supabase
    .from('orders')
    .update({
      status: 'CANCELLED',
      cancel_reason: reason,
    })
    .eq('id', orderId);

  if (error) throw error;
  return { success: true };
}
