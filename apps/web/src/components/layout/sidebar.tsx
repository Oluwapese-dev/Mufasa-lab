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
    <div className="flex flex-col h-full w-64 bg-slate-950 text-white border-r border-slate-800">
      <div className="p-6">
        <h1 className="text-2xl font-bold tracking-tight text-white">🦁 Mufasa Lab</h1>
      </div>
      <div className="flex-1 px-4 space-y-2">
        {routes.map((route) => (
          <Link
            key={route.name}
            href={route.href}
            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-800 transition-colors text-sm font-medium"
          >
            <route.icon className="h-4 w-4" />
            {route.name}
          </Link>
        ))}
      </div>
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-slate-700 flex items-center justify-center">
            U
          </div>
          <div className="text-sm">
            <p className="font-medium">Admin User</p>
            <p className="text-slate-400 text-xs">Super Admin</p>
          </div>
        </div>
      </div>
    </div>
  );
}
