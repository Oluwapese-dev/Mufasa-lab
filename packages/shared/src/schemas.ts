import { z } from 'zod';

export const customerSchema = z.object({
  id: z.string().uuid().optional(),
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  address: z.string().optional(),
});

export type Customer = z.infer<typeof customerSchema>;

export const productSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  sale_price: z.number().min(0),
  cost_price: z.number().min(0).optional(),
  sku: z.string().optional(),
  category: z.string().optional(),
  type: z.string().optional(),
  content_quantity: z.number().int().min(0).optional(),
  image_url: z.string().optional(),
});

export type Product = z.infer<typeof productSchema>;

export const orderSchema = z.object({
  id: z.string().uuid().optional(),
  customer_id: z.string().uuid(),
  status: z.enum(['NEW', 'CONFIRMED', 'PACKED', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'RETURNED', 'CANCELLED']).default('NEW'),
  total_amount: z.number().min(0),
  items: z.array(z.object({
    product_name: z.string().min(1),
    quantity: z.number().min(1),
    price: z.number().min(0)
  })).optional(),
  shipping_address: z.string().min(5),
  logistics_partner_id: z.string().uuid().optional(),
});

export type Order = z.infer<typeof orderSchema>;

export const logisticsPartnerSchema = z.object({
  id: z.string().uuid().optional(),
  company_name: z.string().min(1, "Company name is required"),
  region: z.string().min(1, "Region is required"),
  contact_name: z.string().optional(),
  contact_phone: z.string().optional(),
  contact_email: z.string().email().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']).default('ACTIVE'),
});

export type LogisticsPartner = z.infer<typeof logisticsPartnerSchema>;

export const inventoryMovementSchema = z.object({
  id: z.string().uuid().optional(),
  product_id: z.string().uuid(),
  quantity: z.number().int(),
  type: z.enum(['INBOUND', 'OUTBOUND', 'ADJUSTMENT', 'TRANSFER']),
  location: z.string(),
  reference: z.string().optional(),
});

export type InventoryMovement = z.infer<typeof inventoryMovementSchema>;

export const staffProfileSchema = z.object({
  id: z.string().uuid().optional(),
  full_name: z.string().min(1),
  role: z.enum([
    'SUPER_ADMIN',
    'ADMIN',
    'OPERATIONS_MANAGER',
    'WAREHOUSE_MANAGER',
    'HUB_MANAGER',
    'INVENTORY_CLERK',
    'CALL_CENTER_AGENT',
    'CALL_CENTER_SUPERVISOR',
    'LOGISTICS_COORDINATOR',
    'DELIVERY_DRIVER',
    'FINANCE_ACCOUNTANT',
  ]),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  department: z.string().optional().nullable(),
  hub_id: z.string().optional().nullable(),
});

export type StaffProfile = z.infer<typeof staffProfileSchema>;

export const leadCaptureSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  phone: z.string().min(8, "Phone number is required"),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().min(5, "Delivery address is required"),
  product_id: z.string(),
  quantity: z.number().min(1).default(1),
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
});

export type LeadCapture = z.infer<typeof leadCaptureSchema>;
