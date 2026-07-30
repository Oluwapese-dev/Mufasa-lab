import Link from "next/link";
import { Users, LayoutDashboard, PhoneCall, Package, Truck, Settings } from "lucide-react";

export function Sidebar() {
  const routes = [
    { name: "Overview", href: "/", icon: LayoutDashboard },
    { name: "Call Center", href: "/call-center", icon: PhoneCall },
    { name: "Orders", href: "/orders", icon: Package },
    { name: "Logistics", href: "/logistics", icon: Truck },
    { name: "Customers", href: "/customers", icon: Users },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <div className="flex flex-col h-full w-64 bg-white/10 dark:bg-black/20 backdrop-blur-2xl border-r border-white/20 dark:border-slate-800/50 shadow-2xl transition-all duration-300">
      <div className="p-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">🦁 Mufasa Lab</h1>
      </div>
      <div className="flex-1 px-4 space-y-2">
        {routes.map((route) => (
          <Link
            key={route.name}
            href={route.href}
            className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/20 dark:hover:bg-slate-800/50 transition-all text-sm font-medium text-slate-700 dark:text-slate-200 hover:shadow-sm"
          >
            <route.icon className="h-4 w-4" />
            {route.name}
          </Link>
        ))}
      </div>
      <div className="p-4 border-t border-white/20 dark:border-slate-800/50">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white shadow-inner font-semibold">
            U
          </div>
          <div className="text-sm">
            <p className="font-semibold text-slate-800 dark:text-slate-200">Admin User</p>
            <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">Super Admin</p>
          </div>
        </div>
      </div>
    </div>
  );
}
