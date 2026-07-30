"use client";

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
  Boxes
} from "lucide-react";
import { signOutAction } from "@/app/(auth)/login/actions";
import { Badge } from "@/components/ui/badge";

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();

  const navigationGroups = [
    {
      group: "MAIN DASHBOARD",
      items: [
        { name: "Overview", href: "/", icon: LayoutDashboard },
        { name: "Analytics & Reports", href: "/analytics", icon: BarChart3 },
      ]
    },
    {
      group: "CRM & SALES PIPELINE",
      items: [
        { name: "Call Center Queue", href: "/call-center", icon: PhoneCall, badge: "NEW", badgeColor: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20" },
        { name: "Order Management", href: "/orders", icon: Package },
        { name: "Customer Database", href: "/customers", icon: Users },
      ]
    },
    {
      group: "FULFILLMENT & LOGISTICS",
      items: [
        { name: "Driver Deliveries", href: "/driver", icon: MapPin, badge: "LIVE", badgeColor: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20" },
        { name: "Regional Locations", href: "/logistics", icon: Truck },
        { name: "Warehouse & Stocks", href: "/warehouse", icon: Warehouse },
        { name: "Inventory Audit Trail", href: "/inventory", icon: Boxes },
      ]
    },
    {
      group: "COMMERCE CATALOG",
      items: [
        { name: "Products & Pricing", href: "/products", icon: ShoppingBag },
      ]
    },
    {
      group: "SYSTEM & TEAMS",
      items: [
        { name: "Staff & Role Access", href: "/staff", icon: ShieldCheck },
        { name: "System Settings", href: "/settings", icon: Settings },
      ]
    }
  ];

  return (
    <div className="flex flex-col h-full w-64 bg-white/85 dark:bg-slate-950/80 backdrop-blur-3xl border-r border-slate-200 dark:border-white/10 shadow-2xl transition-all duration-300 font-sans">
      {/* Vera Signature Brand Header */}
      <div className="p-5 hidden md:flex items-center gap-3 border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center text-xl text-white shadow-lg shadow-purple-500/25 border border-white/20">
          🦁
        </div>
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5">
            <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              VERA <span className="text-purple-600 dark:text-purple-400 font-light">| CRM</span>
            </h1>
            <Crown className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
          </div>
          <div className="flex items-center gap-1.5">
            <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-widest">Mufasa Lab</p>
            <Badge className="bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20 text-[9px] px-1.5 py-0 font-mono font-bold">v2.4 PRO</Badge>
          </div>
        </div>
      </div>

      {/* Navigation Grouped Routes */}
      <div className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {navigationGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-1">
            <p className="px-3 text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
              {group.group}
            </p>
            {group.items.map((route) => {
              const isActive = pathname === route.href;
              return (
                <Link
                  key={route.name}
                  href={route.href}
                  onClick={onClose}
                  className={`
                    flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 group relative
                    ${isActive 
                      ? 'bg-gradient-to-r from-purple-500/15 via-purple-500/10 to-transparent dark:from-purple-600/30 dark:via-purple-600/15 dark:to-transparent text-purple-700 dark:text-white border-l-4 border-purple-600 dark:border-purple-400 shadow-sm' 
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 hover:translate-x-0.5'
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
                    <span className="ml-auto h-2 w-2 rounded-full bg-purple-600 dark:bg-purple-400 shadow-sm shrink-0" />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
        
        {/* Storefront Funnel Action */}
        <div className="pt-2">
          <p className="px-3 text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">PUBLIC STOREFRONT</p>
          <Link
            href="/funnel"
            target="_blank"
            className="flex items-center justify-between px-3 py-2.5 mt-1.5 rounded-xl bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-pink-500/10 dark:from-purple-500/20 dark:via-blue-500/15 dark:to-pink-500/20 border border-purple-500/20 dark:border-purple-500/30 text-xs font-bold text-purple-700 dark:text-purple-300 hover:bg-purple-500/20 transition-all shadow-sm"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-purple-500 dark:text-purple-400 animate-pulse" /> Live Sales Funnel
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </Link>
        </div>
      </div>

      {/* Vera Footer Profile Card */}
      <div className="p-3.5 border-t border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-950/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-md border border-white/20">
              M
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-emerald-500 dark:bg-emerald-400 border-2 border-white dark:border-slate-950 rounded-full animate-pulse" />
          </div>
          <div className="text-xs">
            <p className="font-bold text-slate-900 dark:text-white leading-tight">Vera Admin</p>
            <p className="text-purple-600 dark:text-purple-400 text-[10px] font-mono font-semibold">Super Administrator</p>
          </div>
        </div>
        <form action={signOutAction}>
          <button 
            type="submit"
            title="Sign Out" 
            className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
