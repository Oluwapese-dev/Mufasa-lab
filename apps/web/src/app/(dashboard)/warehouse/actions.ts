'use server';

import { supabase } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

export async function recordInventoryMovement(formData: FormData) {
  const productId = formData.get('product_id') as string;
  const quantityStr = formData.get('quantity') as string;
  const movementType = formData.get('movement_type') as string;
  const location = formData.get('location') as string || 'Main Warehouse';
  const reference = formData.get('reference') as string || '';

  if (!productId || !quantityStr || !movementType) {
    return { error: 'Product, Quantity, and Movement Type are required.' };
  }

  const quantity = parseInt(quantityStr, 10);
  if (isNaN(quantity) || quantity <= 0) {
    return { error: 'Quantity must be a positive number.' };
  }

  // 1. Log inventory movement
  const { error: movementError } = await supabase
    .from('inventory_movements')
    .insert({
      product_id: productId,
      quantity,
      type: movementType,
      location,
      reference,
    });

  if (movementError) {
    console.error('Error recording movement:', movementError);
    return { error: movementError.message };
  }

  // 2. Fetch current stock
  const { data: product, error: fetchError } = await supabase
    .from('products')
    .select('stock_quantity')
    .eq('id', productId)
    .single();

  if (fetchError || !product) {
    console.error('Error fetching product stock:', fetchError);
  } else {
    // 3. Update product stock level based on movement type
    let newStock = product.stock_quantity;
    if (movementType === 'INBOUND' || movementType === 'ADJUSTMENT' || movementType === 'PARTNER_RETURN') {
      newStock += quantity;
    } else if (movementType === 'OUTBOUND' || movementType === 'TRANSFER') {
      newStock = Math.max(0, newStock - quantity);
    }

    await supabase
      .from('products')
      .update({ stock_quantity: newStock })
      .eq('id', productId);
  }

  revalidatePath('/warehouse');
  revalidatePath('/inventory');
  revalidatePath('/products');
  return { success: true };
}
