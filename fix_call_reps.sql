ALTER TABLE public.call_reps ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all reads" ON public.call_reps;
CREATE POLICY "Allow all reads" ON public.call_reps FOR SELECT USING (true);
