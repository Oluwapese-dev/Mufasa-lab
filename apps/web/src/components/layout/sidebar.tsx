"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Users, 
  LayoutDashboard, 
  PhoneCall, 
  Package, 
  Truck, 
  Warehouse, 
  ShoppingBag, 
  ShieldCheck, 
  BarChart3, 
  Settings, 
  ExternalLink, 
  MapPin, 
  LogOut,
  Sparkles,
  Crown,
  Boxes,
  Home,
  Headphones,
  Compass,
  CalendarClock,
  Globe,
  UserCircle
} from "lucide-react";
import { signOutAction } from "@/app/(auth)/login/actions";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ROLE_ALLOWED_RAILS } from "@/lib/rbac";

interface RouteItem {
  name: string;
  href: string;
  icon: any;
  badge?: string;
  badgeColor?: string;
}

interface CategoryGroup {
  title: string;
  subtitle: string;
  items: RouteItem[];
}

export function Sidebar({ 
  onClose,
  profileName = "Unknown User",
  designation = "Staff"
}: { 
  onClose?: () => void;
  profileName?: string;
  designation?: string;
}) {
  const pathname = usePathname();
  const [activeCategory, setActiveCategory] = useState<'dashboard' | 'crm' | 'logistics' | 'products' | 'system'>('dashboard');

  // Filter Rail Categories based on role (default to SUPER_ADMIN if unspecified)
  const normalizedRole = (designation || "SUPER_ADMIN").toUpperCase();
  const allowedRails = ROLE_ALLOWED_RAILS[normalizedRole] || ROLE_ALLOWED_RAILS["SUPER_ADMIN"];
  
  const railCategories = [
    { id: 'dashboard', title: 'Dashboard & Reports', icon: Home },
    { id: 'crm', title: 'CRM & Call Center', icon: Headphones },
    { id: 'logistics', title: 'Fulfillment & Logistics', icon: Truck },
    { id: 'products', title: 'Commerce Catalog', icon: ShoppingBag },
    { id: 'system', title: 'System & Security', icon: ShieldCheck },
  ].filter(cat => allowedRails.includes(cat.id as any));

  // Secondary Sub-Menu Panel Groups
  const categorySubMenus: Record<string, CategoryGroup> = {
    dashboard: {
      title: "WORKSPACE",
      subtitle: "Main Executive Hub",
      items: [
        { name: "Overview", href: "/", icon: LayoutDashboard },
        { name: "Analytics & Reports", href: "/analytics", icon: BarChart3 },
        { name: "Ad ROAS & Funnels", href: "/analytics/funnels", icon: BarChart3, badge: "ROAS", badgeColor: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20" },
      ]
    },
    crm: {
      title: "CRM & SALES",
      subtitle: "Call Queue & Leads",
      items: [
        { name: "WebRTC Dialer", href: "/call-center/dialer", icon: PhoneCall, badge: "DIALER", badgeColor: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20" },
        { name: "Call Center Queue", href: "/call-center", icon: PhoneCall },
        { name: "Abandoned Orders", href: "/call-center/abandoned-orders", icon: ShoppingBag, badge: "STALE", badgeColor: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20" },
        { name: "Abandoned Carts", href: "/call-center/abandoned-carts", icon: ShoppingBag, badge: "RECOVER", badgeColor: "bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20" },
        { name: "Customer Segments", href: "/customers/segments", icon: Users, badge: "RFM", badgeColor: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20" },
        { name: "Today's Scheduled", href: "/orders/today", icon: CalendarClock },
        { name: "Tomorrow's Scheduled", href: "/orders/tomorrow", icon: CalendarClock },
        { name: "Order Management", href: "/orders", icon: Package },
        { name: "Customer Database", href: "/customers", icon: Users },
      ]
    },
    logistics: {
      title: "FULFILLMENT",
      subtitle: "Logistics & Stock",
      items: [
        { name: "COD Remittances", href: "/logistics/remittances", icon: ShieldCheck, badge: "HQ", badgeColor: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20" },
        { name: "Driver Deliveries", href: "/driver", icon: MapPin, badge: "LIVE", badgeColor: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20" },
        { name: "Overdue Deliveries", href: "/logistics/overdue", icon: CalendarClock, badge: "STUCK", badgeColor: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20" },
        { name: "Regional Locations", href: "/logistics", icon: Compass },
        { name: "Regional Hub (Ops)", href: "/hub", icon: Warehouse, badge: "HUB", badgeColor: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20" },
        { name: "Warehouse & Stock", href: "/warehouse", icon: Warehouse },
        { name: "Inventory Audit Trail", href: "/inventory", icon: Boxes },
      ]
    },
    products: {
      title: "COMMERCE",
      subtitle: "Products & Pricing",
      items: [
        { name: "Products Catalog", href: "/products", icon: ShoppingBag },
      ]
    },
    system: {
      title: "ADMINISTRATION",
      subtitle: "Staff & Settings",
      items: [
        { name: "My Profile", href: "/settings/profile", icon: UserCircle },
        { name: "Staff Commissions", href: "/staff/commissions", icon: Crown, badge: "BONUS", badgeColor: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20" },
        { name: "Staff & Role Access", href: "/staff", icon: ShieldCheck },
        { name: "System Settings", href: "/settings", icon: Settings },
        { name: "WordPress & Funnels", href: "/settings/integrations", icon: Globe, badge: "WP", badgeColor: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20" },
      ]
    }
  };

  useEffect(() => {
    if (pathname === "/" && allowedRails.includes("dashboard")) {
      setActiveCategory('dashboard');
      return;
    }
    
    let matchedCategory = null;
    for (const [key, category] of Object.entries(categorySubMenus)) {
      // Only check categories the user has access to
      if (!allowedRails.includes(key as any)) continue;
      
      const isMatch = category.items.some(item => 
        item.href !== "/" && pathname.startsWith(item.href)
      );
      if (isMatch) {
        matchedCategory = key as any;
        break;
      }
    }

    if (matchedCategory) {
      setActiveCategory(matchedCategory);
    } else if (allowedRails.length > 0) {
      // Fallback to the first allowed category if no match
      if (!allowedRails.includes(activeCategory as any)) {
        setActiveCategory(allowedRails[0] as any);
      }
    }
  }, [pathname, allowedRails, activeCategory]);

  // If no allowed rails (e.g. DELIVERY_DRIVER), hide the sidebar
  if (allowedRails.length === 0) {
    return null;
  }

  const currentGroup = categorySubMenus[activeCategory] || categorySubMenus[allowedRails[0] as any];

  return (
    <div className="flex h-full font-sans transition-all duration-300">
      {/* 1. PRIMARY NARROW ICON RAIL (w-16) */}
      <div className="w-16 flex flex-col items-center py-4 bg-slate-100/90 dark:bg-slate-950/90 backdrop-blur-3xl border-r border-slate-200 dark:border-white/10 shrink-0 z-20 shadow-xl">
        {/* Brand Logo */}
        <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center text-lg text-white shadow-lg shadow-purple-500/25 border border-white/20 mb-6 shrink-0">
          🦁
        </div>

        {/* Primary Rail Category Icons */}
        <div className="flex-1 flex flex-col gap-3.5 items-center">
          {railCategories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                title={cat.title}
                className={`
                  h-10 w-10 rounded-2xl transition-all duration-200 relative group flex items-center justify-center
                  ${isActive 
                    ? 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/30 border border-purple-400/40 scale-105' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white'
                  }
                `}
              >
                <cat.icon className="h-5 w-5" />
                {/* Tooltip on hover */}
                <span className="absolute left-14 bg-slate-900 text-white text-[11px] font-bold px-2.5 py-1 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 z-50 whitespace-nowrap shadow-xl border border-white/10">
                  {cat.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Rail Footer Controls */}
        <div className="mt-auto flex flex-col gap-3 items-center pt-2">
          <ThemeToggle />
          <form action={signOutAction}>
            <button 
              type="submit"
              title="Sign Out" 
              className="h-10 w-10 rounded-2xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors flex items-center justify-center border border-transparent hover:border-rose-500/20"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* 2. SECONDARY ADJACENT SUB-MENU GLASS PANEL (w-56) */}
      <div className="w-56 flex flex-col h-full bg-white/85 dark:bg-slate-900/80 backdrop-blur-3xl border-r border-slate-200 dark:border-white/10 shrink-0 shadow-2xl">
        {/* Panel Header */}
        <div className="p-4 border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-950/40">
          <div className="flex items-center gap-1">
            <h3 className="text-[10px] font-mono font-bold tracking-widest uppercase text-slate-400 dark:text-slate-500">
              {currentGroup.title}
            </h3>
            <Crown className="h-3 w-3 text-amber-500 ml-auto" />
          </div>
          <p className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
            {currentGroup.subtitle}
          </p>
        </div>

        {/* Sub-menu Navigation Links */}
        <div className="flex-1 p-3 space-y-1 overflow-y-auto">
          {currentGroup.items.map((route: RouteItem) => {
            const isActive = route.href === '/' 
              ? pathname === '/' 
              : pathname === route.href || (route.href === '/orders' && pathname.startsWith('/orders/new'));
            return (
              <Link
                key={route.name}
                href={route.href}
                onClick={onClose}
                className={`
                  flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 group
                  ${isActive 
                    ? 'bg-purple-500/15 dark:bg-purple-600/30 text-purple-700 dark:text-white font-bold border-l-4 border-purple-600 dark:border-purple-400 shadow-sm' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                  }
                `}
              >
                <route.icon className={`h-4 w-4 shrink-0 transition-colors ${isActive ? 'text-purple-600 dark:text-purple-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300'}`} />
                <span className="truncate">{route.name}</span>

                {route.badge && (
                  <Badge variant="outline" className={`ml-auto text-[9px] px-1.5 py-0 font-mono font-bold uppercase ${route.badgeColor}`}>
                    {route.badge}
                  </Badge>
                )}

                {isActive && !route.badge && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-purple-600 dark:bg-purple-400 shadow-sm shrink-0" />
                )}
              </Link>
            );
          })}

        </div>

        {/* Panel Footer Profile Card */}
        <Link href="/settings/profile" onClick={onClose} className="block group">
          <div className="p-3 border-t border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-950/60 flex items-center gap-2.5 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer">
            <div className="relative shrink-0">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-md border border-white/20 uppercase group-hover:shadow-lg transition-all">
                {profileName.charAt(0)}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 bg-emerald-500 dark:bg-emerald-400 border-2 border-white dark:border-slate-950 rounded-full animate-pulse" />
            </div>
            <div className="text-xs truncate">
              <p className="font-bold text-slate-900 dark:text-white truncate group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{profileName}</p>
              <p className="text-slate-500 dark:text-slate-400 text-[10px] font-mono font-semibold truncate">
                {designation.replace(/_/g, ' ')}
              </p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
