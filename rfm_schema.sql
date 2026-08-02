-- Add RFM tracking columns to customers table if they do not exist
ALTER TABLE public.customers
ADD COLUMN IF NOT EXISTS last_order_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS total_orders INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS ltv NUMERIC DEFAULT 0;

-- Create or replace the trigger function to update customer RFM metrics
CREATE OR REPLACE FUNCTION public.update_customer_rfm_metrics()
RETURNS TRIGGER AS $$
BEGIN
    -- Only act if order status is delivered or it is a new order
    IF (TG_OP = 'INSERT') OR (TG_OP = 'UPDATE' AND NEW.status = 'delivered' AND OLD.status != 'delivered') THEN
        
        -- Update total_orders and last_order_date
        UPDATE public.customers
        SET 
            total_orders = (
                SELECT COUNT(*) 
                FROM public.orders 
                WHERE customer_id = NEW.customer_id 
                AND status NOT IN ('cancelled', 'returned')
            ),
            last_order_date = (
                SELECT MAX(created_at) 
                FROM public.orders 
                WHERE customer_id = NEW.customer_id 
            ),
            -- we can optionally update LTV here too, just to be sure it's accurate
            ltv = (
                SELECT COALESCE(SUM(total_amount), 0)
                FROM public.orders
                WHERE customer_id = NEW.customer_id
                AND status = 'delivered'
            )
        WHERE id = NEW.customer_id;

    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS trigger_update_rfm ON public.orders;

-- Create the trigger
CREATE TRIGGER trigger_update_rfm
AFTER INSERT OR UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.update_customer_rfm_metrics();
