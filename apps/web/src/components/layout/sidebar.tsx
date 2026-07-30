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
  Sparkles
} from "lucide-react";
import { signOutAction } from "@/app/(auth)/login/actions";

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();

  const routes = [
    { name: "Overview", href: "/", icon: LayoutDashboard },
    { name: "Call Center", href: "/call-center", icon: PhoneCall },
    { name: "Orders", href: "/orders", icon: Package },
    { name: "Logistics", href: "/logistics", icon: Truck },
    { name: "Deliveries", href: "/driver", icon: MapPin },
    { name: "Inventory", href: "/inventory", icon: Warehouse },
    { name: "Warehouse", href: "/warehouse", icon: Warehouse },
    { name: "Products", href: "/products", icon: ShoppingBag },
    { name: "Customers", href: "/customers", icon: Users },
    { name: "Staff & Roles", href: "/staff", icon: ShieldCheck },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <div className="flex flex-col h-full w-64 bg-slate-900/60 backdrop-blur-3xl border-r border-white/10 shadow-2xl transition-all duration-500 font-sans">
      {/* Brand Header */}
      <div className="p-6 hidden md:flex items-center gap-3 border-b border-white/5">
        <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-xl text-white shadow-lg shadow-purple-500/20 border border-white/20">
          🦁
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1">
            Mufasa Lab
          </h1>
          <p className="text-[10px] font-mono text-purple-400 uppercase tracking-widest font-semibold">CRM & Fulfillment</p>
        </div>
      </div>

      {/* Navigation Routes */}
      <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 pb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
          Core Workspaces
        </p>
        {routes.map((route) => {
          const isActive = pathname === route.href;
          return (
            <Link
              key={route.name}
              href={route.href}
              onClick={onClose}
              className={`
                flex items-center gap-3 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all duration-200
                ${isActive 
                  ? 'bg-gradient-to-r from-blue-600/30 to-purple-600/30 border-blue-500/50 text-white shadow-lg shadow-blue-500/10' 
                  : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5 hover:border-white/10'
                }
              `}
            >
              <route.icon className={`h-4 w-4 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
              <span>{route.name}</span>
              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-400 shadow-sm shadow-blue-400" />
              )}
            </Link>
          );
        })}
        
        <div className="pt-6 pb-2">
          <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Public Storefront</p>
          <Link
            href="/funnel"
            target="_blank"
            className="flex items-center justify-between px-3 py-2.5 mt-1.5 rounded-xl bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 border border-blue-500/20 text-xs font-bold text-blue-400 hover:bg-blue-500/20 transition-all"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-purple-400" /> Live Sales Funnel
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </Link>
        </div>
      </div>

      {/* Footer Profile Section */}
      <div className="p-4 border-t border-white/10 bg-slate-950/40 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs shadow-inner">
            M
          </div>
          <div className="text-xs">
            <p className="font-bold text-white">Super Admin</p>
            <p className="text-slate-500 text-[10px] font-mono">admin@mufasa.lab</p>
          </div>
        </div>
        <form action={signOutAction}>
          <button 
            type="submit"
            title="Sign Out" 
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
