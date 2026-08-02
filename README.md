# Mufasa Lab 🦁

**Mufasa Lab** is an end-to-end E-Commerce, Multi-Region Logistics, CRM, and Call Center Operations Platform.

---

## 🏛️ System Architecture

```text
                                +-----------------------------------+
                                |     Public Sales Funnel Page      |
                                |     (Lead / Order Capture)        |
                                +-----------------+-----------------+
                                                  |
                                                  v
                                +-----------------+-----------------+
                                |      Supabase Cloud Platform      |
                                |  (PostgreSQL, Auth, RLS, Storage) |
                                +--------+-----------------+--------+
                                         |                 |
                    +--------------------+                 +--------------------+
                    |                                                           |
                    v                                                           v
  +-----------------+-----------------+                       +-----------------+-----------------+
  |      Next.js Web Dashboard        |                       |    Expo React Native Mobile App |
  | (iOS Clear Glass Admin & Staff)   |                       | (Drivers, Warehouse, Call Queue)|
  +-----------------------------------+                       +---------------------------------+
```

---

## 🔑 Role-Based Access Control (RBAC) Matrix

| Role | Access Level / Key Permissions |
| :--- | :--- |
| **Super Admin** | Full access to all modules, system configurations, and staff invitations. |
| **Operations Manager** | Order pipeline oversight, logistics partner assignments, performance KPIs. |
| **Warehouse Manager** | Stock movements, cycle counts, bin locations, and transfer manifests. |
| **Call Center Agent** | Priority lead queue, script execution, outcome logging, and callback scheduling. |
| **Delivery Driver** | Mobile app access for assigned deliveries and Proof of Delivery (POD) photo/signature capture. |
| **Finance / Accountant**| Read-only access to sales, revenue metrics, and order financial history. |

---
Role Mappings Overview
SUPER_ADMIN / ADMIN: Full system access.

WAREHOUSE_MANAGER: /logistics/*, /warehouse/*, /inventory/*, /products/*.

CALL_CENTER_AGENT: /call-center/*, /orders/*, /customers/*.

DELIVERY_DRIVER: /driver/*.

OPERATIONS_MANAGER: /analytics/*, /logistics/*, /orders/*, /customers/*

## 🚀 Environment Variables (`.env`)

Create a `.env` file at the root level using `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

---

## 🗄️ Database Setup & Migrations

1. Link your local project to Supabase CLI:
   ```bash
   npx supabase link --project-ref your-project-ref
   ```
2. Apply migrations (includes complete schema, RLS policies, and seed data):
   ```bash
   npx supabase db push
   ```

---

## 💻 Local Development

```bash
# 1. Install all monorepo dependencies
npm install

# 2. Run web application locally (http://localhost:3000)
npm run dev

# 3. Run mobile application via Expo
cd apps/mobile
npm start
```

---

## 🌐 Production Deployment

### Web Application (Vercel)
1. Push code to your GitHub repository.
2. Connect repository on [Vercel](https://vercel.com).
3. Set environment variables `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Deployment builds automatically using `vercel.json`.

### Mobile Application (EAS Build / Expo)
1. Install EAS CLI: `npm install -g eas-cli`
2. Build Android APK/AAB: `eas build --platform android`
3. Build iOS IPA: `eas build --platform ios`
