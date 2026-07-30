import { z } from 'zod';

export const customerSchema = z.object({
  id: z.string().uuid().optional(),
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export type Customer = z.infer<typeof customerSchema>;

export const productSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  base_price: z.number().min(0),
  cost_price: z.number().min(0).optional(),
  sku: z.string().optional(),
});

export type Product = z.infer<typeof productSchema>;

export const orderSchema = z.object({
  id: z.string().uuid().optional(),
  customer_id: z.string().uuid(),
  status: z.enum(['NEW', 'CONFIRMED', 'PACKED', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'RETURNED', 'CANCELLED']).default('NEW'),
  total_amount: z.number().min(0),
  shipping_address: z.string().min(5),
  logistics_partner_id: z.string().uuid().optional(),
});

export type Order = z.infer<typeof orderSchema>;
