-- Add remittance tracking fields to the orders table
ALTER TABLE public.orders 
ADD COLUMN remittance_status text DEFAULT 'PENDING',
ADD COLUMN remittance_batch_id text;

-- Add a comment to explain the fields
COMMENT ON COLUMN public.orders.remittance_status IS 'Tracks the remittance state: PENDING, IN_BATCH, or REMITTED';
COMMENT ON COLUMN public.orders.remittance_batch_id IS 'The ID of the remittance batch this order is locked into';
