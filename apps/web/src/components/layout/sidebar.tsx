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
  Crown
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
    <div className="flex flex-col h-full w-64 bg-slate-950/70 backdrop-blur-3xl border-r border-white/10 shadow-2xl transition-all duration-500 font-sans">
      {/* Brand Header */}
      <div className="p-6 hidden md:flex items-center gap-3 border-b border-white/10">
        <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-purple-600 via-blue-600 to-pink-500 flex items-center justify-center text-xl text-white shadow-lg shadow-purple-500/25 border border-white/20">
          🦁
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
            Mufasa Lab <Crown className="h-3.5 w-3.5 text-amber-400" />
          </h1>
          <p className="text-[10px] font-mono text-purple-400 uppercase tracking-widest font-bold">Vera CRM Edition</p>
        </div>
      </div>

      {/* Navigation Routes */}
      <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Workspaces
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
                  ? 'bg-gradient-to-r from-purple-600/30 via-blue-600/30 to-pink-600/20 border-purple-500/50 text-white shadow-lg shadow-purple-500/15' 
                  : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5 hover:border-white/10'
                }
              `}
            >
              <route.icon className={`h-4 w-4 ${isActive ? 'text-purple-400' : 'text-slate-500'}`} />
              <span>{route.name}</span>
              {isActive && (
                <span className="ml-auto h-2 w-2 rounded-full bg-purple-400 shadow-sm shadow-purple-400" />
              )}
            </Link>
          );
        })}
        
        <div className="pt-6 pb-2">
          <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Public Storefront</p>
          <Link
            href="/funnel"
            target="_blank"
            className="flex items-center justify-between px-3 py-2.5 mt-1.5 rounded-xl bg-gradient-to-r from-purple-500/15 via-blue-500/15 to-pink-500/15 border border-purple-500/30 text-xs font-bold text-purple-300 hover:bg-purple-500/25 transition-all shadow-sm"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-purple-400" /> Live Sales Funnel
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </Link>
        </div>
      </div>

      {/* Footer Profile Section */}
      <div className="p-4 border-t border-white/10 bg-slate-950/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-md border border-white/20">
            M
          </div>
          <div className="text-xs">
            <p className="font-bold text-white">Vera Staff Portal</p>
            <p className="text-purple-400 text-[10px] font-mono">Role Authenticated</p>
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
