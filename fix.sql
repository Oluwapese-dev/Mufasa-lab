ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all operations" ON public.order_items;
CREATE POLICY "Allow all operations" ON public.order_items FOR ALL USING (true) WITH CHECK (true);
