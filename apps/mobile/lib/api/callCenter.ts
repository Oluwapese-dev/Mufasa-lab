import { supabase } from '../supabase';

export interface OrderItem {
  id?: string;
  product_name: string;
  quantity: number;
  price?: number;
  unit_price?: number;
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
  last_order_date?: string;
  total_orders?: number;
  ltv?: number;
}

export interface CallLeadOrder {
  id: string;
  status: 'NEW' | 'CONFIRMED' | 'SCHEDULED' | 'CANCELLED' | 'IN_TRANSIT' | 'DELIVERED';
  total_amount: number;
  shipping_address?: string;
  shipping_city?: string;
  customer_id?: string;
  customers?: Customer;
  order_items?: OrderItem[];
  cancel_reason?: string;
  scheduled_date?: string;
  follow_up_comment?: string;
  created_at?: string;
  assigned_hub_id?: string;
  assigned_call_rep_id?: string;
  call_reps?: { name: string };
  notes?: string;
}

export interface AbandonedCart {
  id: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  state?: string;
  product_id?: string;
  quantity?: number;
  total_amount?: number;
  custom_price?: number;
  last_active_at?: string;
  recovered?: boolean;
  assigned_call_rep_id?: string;
  products?: {
    name?: string;
  };
}

export type CallMenuCategory = 
  | 'NEW_QUEUE'
  | 'TODAY_SCHEDULE' 
  | 'TOMORROW_SCHEDULE' 
  | 'ABANDONED_ORDERS' 
  | 'ABANDONED_CARTS'
  | 'ALL_HISTORY';

export function isStateMatching(stateA?: string, stateB?: string): boolean {
  if (!stateA || !stateB) return false;
  
  const normA = stateA.toLowerCase().trim();
  const normB = stateB.toLowerCase().trim();

  if (normA === normB) return true;

  const fctAliases = ['fct', 'abuja', 'fct, abuja', 'fct,abuja', 'fct - abuja', 'federal capital territory'];
  const isA_FCT = fctAliases.some(alias => normA.includes(alias));
  const isB_FCT = fctAliases.some(alias => normB.includes(alias));
  if (isA_FCT && isB_FCT) return true;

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

export async function fetchCallCenterCategoryData(category: CallMenuCategory, activeRepId?: string, isSuperAdmin?: boolean) {
  const getLocalDateStr = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const todayStr = getLocalDateStr(new Date());
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = getLocalDateStr(tomorrow);
  const thresholdDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  if (category === 'ABANDONED_CARTS') {
    let q = supabase
      .from('abandoned_carts')
      .select(`
        *,
        products:product_id (name)
      `)
      .eq('recovered', false);
      
    if (activeRepId && !isSuperAdmin) {
      q = q.or(`assigned_call_rep_id.eq.${activeRepId},assigned_call_rep_id.is.null`);
    }
    
    const { data, error } = await q.order('last_active_at', { ascending: false });

    if (error) throw error;
    return { type: 'CARTS' as const, items: data || [] };
  }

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
      assigned_call_rep_id,
      call_reps (
        name
      ),
      customers (
        id,
        first_name,
        last_name,
        phone,
        whatsapp,
        email,
        address,
        last_order_date,
        total_orders,
        ltv
      ),
      order_items (
        id,
        product_name,
        quantity,
        price
      )
    `);

  switch (category) {
    case 'NEW_QUEUE':
      query = query.eq('status', 'NEW').gte('created_at', thresholdDate).order('created_at', { ascending: false });
      break;
    case 'TODAY_SCHEDULE':
      query = query
        .eq('status', 'SCHEDULED')
        .gte('scheduled_date', todayStr)
        .lt('scheduled_date', tomorrowStr)
        .order('created_at', { ascending: false });
      break;
    case 'TOMORROW_SCHEDULE':
      const dayAfter = new Date();
      dayAfter.setDate(dayAfter.getDate() + 2);
      const dayAfterStr = getLocalDateStr(dayAfter);
      
      query = query
        .eq('status', 'SCHEDULED')
        .gte('scheduled_date', tomorrowStr)
        .lt('scheduled_date', dayAfterStr)
        .order('created_at', { ascending: false });
      break;
    case 'ABANDONED_ORDERS':
      query = query.eq('status', 'NEW').lt('created_at', thresholdDate).order('created_at', { ascending: false });
      break;
    case 'ALL_HISTORY':
    default:
      query = query.order('created_at', { ascending: false }).limit(50);
      break;
  }

  if (activeRepId && !isSuperAdmin) {
    query = query.eq('assigned_call_rep_id', activeRepId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return { type: 'ORDERS' as const, items: data || [] };
}

export async function fetchCallCenterMenuCounts(activeRepId?: string, isSuperAdmin?: boolean) {
  const getLocalDateStr = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dStr = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dStr}`;
  };

  const todayStr = getLocalDateStr(new Date());
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = getLocalDateStr(tomorrow);
  
  const dayAfter = new Date();
  dayAfter.setDate(dayAfter.getDate() + 2);
  const dayAfterStr = getLocalDateStr(dayAfter);

  const thresholdDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  let qNew = supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'NEW').gte('created_at', thresholdDate);
  let qToday = supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'SCHEDULED').gte('scheduled_date', todayStr).lt('scheduled_date', tomorrowStr);
  let qTomorrow = supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'SCHEDULED').gte('scheduled_date', tomorrowStr).lt('scheduled_date', dayAfterStr);
  let qAbOrders = supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'NEW').lt('created_at', thresholdDate);
  let qAbCarts = supabase.from('abandoned_carts').select('id', { count: 'exact', head: true }).eq('recovered', false);

  if (activeRepId && !isSuperAdmin) {
    qNew = qNew.eq('assigned_call_rep_id', activeRepId);
    qToday = qToday.eq('assigned_call_rep_id', activeRepId);
    qTomorrow = qTomorrow.eq('assigned_call_rep_id', activeRepId);
    qAbOrders = qAbOrders.eq('assigned_call_rep_id', activeRepId);
    qAbCarts = qAbCarts.eq('assigned_call_rep_id', activeRepId);
  }

  try {
    const [
      { count: newCount },
      { count: todayCount },
      { count: tomorrowCount },
      { count: abOrdersCount },
      { count: abCartsCount }
    ] = await Promise.all([
      qNew, qToday, qTomorrow, qAbOrders, qAbCarts
    ]);

    return {
      newQueue: newCount || 0,
      todaySchedule: todayCount || 0,
      tomorrowSchedule: tomorrowCount || 0,
      abandonedOrders: abOrdersCount || 0,
      abandonedCarts: abCartsCount || 0,
    };
  } catch (err) {
    console.log('Error fetching menu counts:', err);
    return {
      newQueue: 0,
      todaySchedule: 0,
      tomorrowSchedule: 0,
      abandonedOrders: 0,
      abandonedCarts: 0,
    };
  }
}

export async function confirmOrderMobile(orderId: string): Promise<{
  success: boolean;
  hubAssigned: boolean;
  hubName: string | null;
}> {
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

  const { data: partners } = await supabase
    .from('logistics_partners')
    .select('id, company_name, covered_locations, status')
    .eq('status', 'ACTIVE');

  let assignedHubId: string | null = null;
  let assignedHubName: string | null = null;

  if (partners && partners.length > 0) {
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
      assignedHubId = partners[0].id;
      assignedHubName = partners[0].company_name;
    }
  }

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

export async function scheduleOrderMobile(orderId: string, scheduledDate: string, timeSlot: string, comment: string) {
  const { error } = await supabase
    .from('orders')
    .update({
      status: 'SCHEDULED',
      scheduled_date: scheduledDate,
      follow_up_comment: timeSlot ? `[${timeSlot}] ${comment}` : comment,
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

export async function recoverAbandonedCartMobile(cart: AbandonedCart) {
  try {
    // 1. Create or match customer
    let customerId: string | null = null;
    const phone = cart.phone || '00000000';
    const { data: existingCustomer } = await supabase
      .from('customers')
      .select('id')
      .eq('phone', phone)
      .maybeSingle();

    if (existingCustomer) {
      customerId = existingCustomer.id;
    } else {
      const { data: newCustomer, error: custError } = await supabase
        .from('customers')
        .insert({
          first_name: cart.first_name || 'Customer',
          last_name: cart.last_name || '',
          phone: cart.phone,
          whatsapp: cart.whatsapp || cart.phone,
          email: cart.email,
          address: cart.address || 'No Address Provided',
        })
        .select('id')
        .single();
      
      if (custError) throw custError;
      customerId = newCustomer?.id;
    }

    // 2. Create Order
    const { data: newOrder, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_id: customerId,
        status: 'NEW',
        total_amount: cart.total_amount || 0,
        shipping_address: cart.address || `${cart.state || 'Lagos'}`,
        assigned_call_rep_id: cart.assigned_call_rep_id || undefined,
      })
      .select('id')
      .single();

    if (orderError) throw orderError;

    // 3. Create Order Item if product exists
    if (cart.products?.name && newOrder?.id) {
      await supabase.from('order_items').insert({
        order_id: newOrder.id,
        product_name: cart.products.name,
        quantity: cart.quantity || 1,
        price: cart.custom_price || 0,
      });
    }

    // 4. Mark cart as recovered
    await supabase
      .from('abandoned_carts')
      .update({ recovered: true })
      .eq('id', cart.id);

    return { success: true, orderId: newOrder?.id };
  } catch (err: any) {
    console.error('Error recovering abandoned cart:', err);
    throw err;
  }
}

export async function discardAbandonedCartMobile(cartId: string) {
  try {
    // We mark it as recovered to remove it from the active queue
    // (In a fuller schema we might have a 'status' like 'DISMISSED')
    const { error } = await supabase
      .from('abandoned_carts')
      .update({ recovered: true })
      .eq('id', cartId);

    if (error) throw error;
    return { success: true };
  } catch (err: any) {
    console.error('Error discarding cart:', err);
    throw err;
  }
}
