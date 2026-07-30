# 🦁 MUFASA LAB - Full E-Commerce CRM & Fulfillment System Architecture

## 1. Executive Summary & Business Architecture
**Mufasa Lab** is an end-to-end, multi-region E-Commerce CRM, Order Processing, Call Center, and Fulfillment Management Platform tailored for social media advertising funnels, WordPress/Elementor embeddable lead forms, call center confirmation workflows, regional bulk logistics partners, local warehousing, and mobile driver delivery execution.

### Core Business Flow:
1. **Ad Campaign & Lead Ingestion**:
   - Social Media Ads direct traffic to either standalone Next.js sales funnels (`/funnel`) or embedded iframe forms on WordPress/Elementor (`/embed/funnel-form`).
   - Customer submits form -> Ingested into database as Customer + Order with status `NEW`.

2. **Call Center Confirmation Pipeline**:
   - Call Center Agents review incoming `NEW` leads in real-time.
   - Quick one-touch actions: **Call**, **WhatsApp** (prefilled message template), **Confirm Order** (`NEW` -> `CONFIRMED`), or **Cancel**.

3. **Order Fulfillment & Regional Dispatch**:
   - `CONFIRMED` orders are routed to:
     - **Local Warehouse**: Dispatched to internal delivery drivers.
     - **Regional Logistics Partners**: Bulk stock transferred to regional partners; individual orders assigned to specific partner regional centers.

4. **Delivery Execution & Cash on Delivery (COD)**:
   - Drivers or Regional Partners execute delivery.
   - Status updated (`IN_TRANSIT` -> `DELIVERED` or `RETURNED`).
   - Cash on Delivery (COD) collection reconciled into finance analytics.

5. **Management & Analytics**:
   - Super Admin & Operations Managers monitor revenue, delivery SLA, call agent conversion rate, stock levels across local and regional warehouses.

---

## 2. Supabase SQL Database Blueprint

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ENUMS
CREATE TYPE user_role AS ENUM (
  'SUPER_ADMIN',
  'OPERATIONS_MANAGER',
  'CALL_CENTER_AGENT',
  'CALL_CENTER_SUPERVISOR',
  'WAREHOUSE_MANAGER',
  'LOGISTICS_COORDINATOR',
  'DELIVERY_DRIVER'
);

CREATE TYPE order_status AS ENUM (
  'NEW',           -- Fresh lead captured from funnel/form
  'CONFIRMED',     -- Call center confirmed details
  'PACKED',        -- Packed at warehouse
  'ASSIGNED',      -- Assigned to driver or logistics partner
  'IN_TRANSIT',    -- Out for delivery
  'DELIVERED',     -- Successfully delivered & COD collected
  'RETURNED',      -- Delivery failed / rejected
  'CANCELLED'      -- Cancelled by customer/call center
);

CREATE TYPE movement_type AS ENUM ('INBOUND', 'OUTBOUND', 'ADJUSTMENT', 'TRANSFER');

-- 1. PRODUCTS TABLE
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  description TEXT,
  base_price NUMERIC(12,2) NOT NULL,
  cost_price NUMERIC(12,2) DEFAULT 0.00,
  stock_quantity INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CUSTOMERS TABLE
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  whatsapp TEXT,
  address TEXT NOT NULL,
  city TEXT,
  state_region TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. REGIONAL LOGISTICS PARTNERS
CREATE TABLE logistics_partners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name TEXT NOT NULL,
  region TEXT NOT NULL,
  contact_name TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  status TEXT DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ORDERS & LEADS TABLE
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  status order_status DEFAULT 'NEW',
  total_amount NUMERIC(12,2) NOT NULL,
  shipping_address TEXT NOT NULL,
  state_region TEXT,
  logistics_partner_id UUID REFERENCES logistics_partners(id) ON DELETE SET NULL,
  assigned_driver_id UUID,
  call_agent_id UUID,
  notes TEXT,
  utm_source TEXT,
  utm_campaign TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. ORDER ITEMS TABLE
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  price NUMERIC(12,2) NOT NULL
);

-- 6. INVENTORY MOVEMENTS (WAREHOUSE & REGIONAL BULK STOCK)
CREATE TABLE inventory_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INT NOT NULL,
  type movement_type NOT NULL,
  location TEXT NOT NULL,
  reference TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. STAFF PROFILES TABLE
CREATE TABLE staff_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role user_role DEFAULT 'CALL_CENTER_AGENT',
  department TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 3. High-Level Folder Structure (Turborepo + Monorepo)

```
Mufasa-lab/
├── apps/
│   ├── web/                           # Next.js 15 App Router (Web Dashboard & Embeds)
│   │   ├── app/
│   │   │   ├── (public)/              # Public pages & embed forms
│   │   │   │   ├── embed/
│   │   │   │   │   └── funnel-form/   # Elementor/WordPress iframe form page
│   │   │   │   └── funnel/            # Standalone landing page funnel
│   │   │   ├── (dashboard)/           # Protected Staff CRM & Admin Dashboard
│   │   │   │   ├── call-center/       # Call Center agent queue & confirmation modal
│   │   │   │   ├── orders/            # Order processing & manual creation
│   │   │   │   ├── driver/            # Mobile-optimized driver delivery view
│   │   │   │   ├── warehouse/         # Inventory count & stock movements
│   │   │   │   ├── logistics/         # Regional partner management
│   │   │   │   ├── customers/         # Customer database
│   │   │   │   ├── products/          # Catalog & stock management
│   │   │   │   ├── analytics/         # Financial, SLA & KPI reports
│   │   │   │   └── staff/             # Roles & team access
│   │   │   └── api/                   # Webhook & lead capture endpoints
│   │   ├── components/
│   │   │   ├── ui/                    # Tailwind / Shadcn UI components
│   │   │   ├── layout/                # Shell, Header, Navigation
│   │   │   ├── call-center/           # Call center split view components
│   │   │   ├── driver/                # Driver cards & action buttons
│   │   │   └── warehouse/             # Stock tracking forms
│   │   └── lib/
│   │       └── supabase/              # Server & Client Supabase instances
│   │
│   └── mobile/                        # React Native (Expo) Driver & Staff App
│       ├── App.tsx                    # Multi-role staff interface
│       ├── lib/
│       │   └── supabase.ts            # Mobile-optimized Supabase client
│       └── package.json
│
└── packages/
    └── shared/                        # Shared Zod schemas & TypeScript types
        ├── src/
        │   └── schemas.ts
        └── package.json
```

---

## 4. Master Prompt for AI Agents

```markdown
Build the complete "Mufasa Lab" E-Commerce CRM, Order Processing, Call Center, and Bulk Fulfillment Platform.

Core Deliverables:
1. Public Form & Lead Ingestion (`/embed/funnel-form` & `/api/leads`):
   - Elementor/WordPress embeddable iframe form capturing Full Name, Phone, WhatsApp, Address, Product, Quantity.
   - Creates Customer and Order in Supabase with status 'NEW'.

2. Call Center Queue & Follow-up Interface (`/call-center`):
   - Real-time agent workspace listing 'NEW' leads.
   - Instant phone call button (`tel:`), WhatsApp button (`wa.me` template), "Confirm Order" (`NEW` -> `CONFIRMED`), "Cancel Order".

3. Order Management & Regional Dispatch (`/orders` & `/logistics`):
   - Dispatch confirmed orders to either Local Warehouse or Regional Logistics Partners.
   - Bulk inventory movement tracking between main warehouse and regional partner hubs.

4. Mobile-Optimized Driver Dashboard (`/driver` & Expo App):
   - Delivery driver view for `IN_TRANSIT` / `ASSIGNED` orders with one-click "Mark Delivered" & COD collection recording.

5. Technology Requirements:
   - Next.js 15 App Router, React 19, Tailwind CSS, Lucide Icons, Supabase SQL (`@supabase/supabase-js`, `@supabase/ssr`).
   - Expo React Native for mobile client fallback.
   - Fully dynamic end-to-end database connectivity using Server Actions and client components.
```
