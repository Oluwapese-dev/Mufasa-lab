-- 1. Create Remittance Batches Table
CREATE TABLE IF NOT EXISTS public.remittance_batches (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    partner_id UUID REFERENCES public.logistics_partners(id) ON DELETE CASCADE,
    batch_reference TEXT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. Create Stock Requests Table
CREATE TABLE IF NOT EXISTS public.stock_requests (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    partner_id UUID REFERENCES public.logistics_partners(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. Set RLS Policies (Allow authenticated users full access for now)
ALTER TABLE public.remittance_batches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all for authenticated users" ON public.remittance_batches FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE public.stock_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all for authenticated users" ON public.stock_requests FOR ALL USING (auth.role() = 'authenticated');
