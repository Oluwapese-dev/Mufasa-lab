-- Add assigned_call_rep_id to abandoned_carts table
ALTER TABLE public.abandoned_carts 
ADD COLUMN IF NOT EXISTS assigned_call_rep_id uuid REFERENCES public.staff_profiles(id);

CREATE INDEX IF NOT EXISTS idx_abandoned_carts_assigned_rep_id ON public.abandoned_carts(assigned_call_rep_id);

-- Update RLS policies
DROP POLICY IF EXISTS "Allow agents to update abandoned carts" ON public.abandoned_carts;
CREATE POLICY "Allow agents to update abandoned carts"
ON public.abandoned_carts FOR UPDATE
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');
