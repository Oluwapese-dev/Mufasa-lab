-- Create a function to calculate and insert commission
CREATE OR REPLACE FUNCTION public.calculate_agent_commission()
RETURNS TRIGGER
SECURITY DEFINER
AS $$
DECLARE
    v_commission_type TEXT;
    v_commission_value DECIMAL;
    v_commission_amount DECIMAL(10,2);
BEGIN
    -- Only proceed if there is an assigned call rep and the order is marked as DELIVERED
    IF NEW.assigned_call_rep_id IS NOT NULL THEN
        -- Fetch settings
        SELECT value INTO v_commission_type FROM public.platform_settings WHERE key = 'commission_type';
        SELECT value::DECIMAL INTO v_commission_value FROM public.platform_settings WHERE key = 'commission_value';

        -- Default values if settings are not set
        IF v_commission_type IS NULL THEN v_commission_type := 'FLAT'; END IF;
        IF v_commission_value IS NULL THEN v_commission_value := 0; END IF;

        IF v_commission_value > 0 THEN
            -- Calculate amount
            IF v_commission_type = 'PERCENTAGE' THEN
                v_commission_amount := (NEW.total_amount * v_commission_value) / 100.0;
            ELSE
                v_commission_amount := v_commission_value;
            END IF;

            -- Insert into agent_commissions
            INSERT INTO public.agent_commissions (agent_id, order_id, amount, status)
            VALUES (NEW.assigned_call_rep_id, NEW.id, v_commission_amount, 'PENDING');
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if any
DROP TRIGGER IF EXISTS trigger_calculate_commission ON public.orders;

-- Create the trigger
CREATE TRIGGER trigger_calculate_commission
AFTER UPDATE OF status ON public.orders
FOR EACH ROW
WHEN (NEW.status = 'DELIVERED' AND OLD.status IS DISTINCT FROM 'DELIVERED')
EXECUTE FUNCTION public.calculate_agent_commission();
