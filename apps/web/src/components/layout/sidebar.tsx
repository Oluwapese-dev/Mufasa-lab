import Link from "next/link";
import { Users, LayoutDashboard, PhoneCall, Package, Truck, Warehouse, ShoppingBag, ShieldCheck, BarChart3, Settings, ExternalLink, MapPin, LogOut } from "lucide-react";
import { signOutAction } from "@/app/(auth)/login/actions";

export function Sidebar({ onClose }: { onClose?: () => void }) {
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
    <div className="flex flex-col h-full w-64 bg-white/90 md:bg-white/40 dark:bg-slate-900/90 md:dark:bg-slate-900/40 backdrop-blur-3xl border-r border-white/60 dark:border-white/10 shadow-[4px_0_24px_0_rgba(0,0,0,0.02)] dark:shadow-[4px_0_24px_0_rgba(0,0,0,0.2)] transition-all duration-500">
      <div className="p-6 hidden md:block">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">🦁 Mufasa Lab</h1>
      </div>
      <div className="flex-1 px-4 py-4 md:py-0 space-y-1.5 overflow-y-auto">
        {routes.map((route) => (
          <Link
            key={route.name}
            href={route.href}
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2 rounded-xl border border-transparent hover:bg-white/60 dark:hover:bg-slate-800/60 hover:border-white/60 dark:hover:border-white/10 transition-all text-sm font-medium text-slate-700 dark:text-slate-200 hover:shadow-[0_4px_12px_0_rgba(0,0,0,0.05)] dark:hover:shadow-none"
          >
            <route.icon className="h-4 w-4" />
            {route.name}
          </Link>
        ))}
        
        <div className="pt-4 pb-2">
          <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Storefront</p>
          <Link
            href="/funnel"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 mt-1 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 transition-all"
          >
            <span>Sales Funnel</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
      <div className="p-4 border-t border-white/20 dark:border-slate-800/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white shadow-inner font-semibold">
            M
          </div>
          <div className="text-sm">
            <p className="font-semibold text-slate-800 dark:text-slate-200">Staff Portal</p>
            <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">Role Active</p>
          </div>
        </div>
        <form action={signOutAction}>
          <button 
            type="submit"
            title="Sign Out" 
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
