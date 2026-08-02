CREATE TABLE IF NOT EXISTS public.call_reps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    quick_pin TEXT,
    last_assigned_at TIMESTAMPTZ DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS assigned_call_rep_id UUID REFERENCES public.call_reps(id) ON DELETE SET NULL;

ALTER TABLE public.abandoned_carts 
ADD COLUMN IF NOT EXISTS assigned_call_rep_id UUID REFERENCES public.call_reps(id) ON DELETE SET NULL;

-- Create the trigger function
CREATE OR REPLACE FUNCTION public.auto_assign_call_rep()
RETURNS TRIGGER AS $$
DECLARE
    next_rep_id UUID;
BEGIN
    -- Find the active rep with the oldest last_assigned_at
    SELECT id INTO next_rep_id
    FROM public.call_reps
    WHERE is_active = true
    ORDER BY last_assigned_at ASC NULLS FIRST, id ASC
    LIMIT 1
    FOR UPDATE SKIP LOCKED;

    IF next_rep_id IS NOT NULL THEN
        -- Assign the order/cart
        NEW.assigned_call_rep_id := next_rep_id;
        
        -- Update the last_assigned_at timestamp
        UPDATE public.call_reps
        SET last_assigned_at = NOW()
        WHERE id = next_rep_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to orders (only when status is NEW and it's a new insert)
DROP TRIGGER IF EXISTS trigger_assign_order_to_call_rep ON public.orders;
CREATE TRIGGER trigger_assign_order_to_call_rep
BEFORE INSERT ON public.orders
FOR EACH ROW
WHEN (NEW.status = 'NEW' AND NEW.assigned_call_rep_id IS NULL)
EXECUTE FUNCTION public.auto_assign_call_rep();

-- Apply trigger to abandoned_carts
DROP TRIGGER IF EXISTS trigger_assign_cart_to_call_rep ON public.abandoned_carts;
CREATE TRIGGER trigger_assign_cart_to_call_rep
BEFORE INSERT ON public.abandoned_carts
FOR EACH ROW
WHEN (NEW.assigned_call_rep_id IS NULL)
EXECUTE FUNCTION public.auto_assign_call_rep();
