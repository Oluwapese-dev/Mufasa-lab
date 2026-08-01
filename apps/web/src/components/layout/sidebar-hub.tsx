"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Package, 
  MapPin, 
  LogOut,
  Warehouse,
  Boxes,
  DollarSign,
  QrCode,
  AlertTriangle,
  BarChart3,
  Smartphone
} from "lucide-react";
import { signOutAction } from "@/app/(auth)/login/actions";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function SidebarHub({ 
  onClose,
  profileName = "Unknown User",
  designation = "Staff"
}: { 
  onClose?: () => void;
  profileName?: string;
  designation?: string;
}) {
  const pathname = usePathname();

  const routes = [
    { name: "My Dashboard", href: "/hub", icon: Warehouse },
    { name: "Assigned Orders", href: "/hub/orders", icon: Package },
    { name: "Local Dispatch", href: "/hub/dispatch", icon: MapPin },
    { name: "Inventory & Transfers", href: "/hub/inventory", icon: Boxes },
    { name: "COD Finances", href: "/hub/finances", icon: DollarSign },
    { name: "Package Scanner", href: "/hub/scanner", icon: QrCode },
    { name: "NDR Queue", href: "/hub/ndr", icon: AlertTriangle },
    { name: "Hub Analytics", href: "/hub/analytics", icon: BarChart3 },
    { name: "Driver Mobile App", href: "/driver", icon: Smartphone },
  ];

  return (
    <div className="flex h-full font-sans transition-all duration-300">
      {/* 1. PRIMARY NARROW ICON RAIL */}
      <div className="w-20 flex flex-col items-center py-4 bg-slate-100/90 dark:bg-slate-950/90 backdrop-blur-3xl border-r border-slate-200 dark:border-white/10 shrink-0 z-20 shadow-xl">
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-blue-500/25 border border-white/20 mb-6 shrink-0">
          HUB
        </div>

        {/* Rail Footer Controls */}
        <div className="mt-auto flex flex-col gap-4 items-center pt-2">
          <ThemeToggle />
          <form action={signOutAction}>
            <button 
              type="submit"
              title="Sign Out" 
              className="h-10 w-10 rounded-2xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors flex items-center justify-center border border-transparent hover:border-rose-500/20"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>

      {/* 2. SECONDARY SUB-MENU */}
      <div className="w-64 flex flex-col h-full bg-white/85 dark:bg-slate-900/80 backdrop-blur-3xl border-r border-slate-200 dark:border-white/10 shrink-0 shadow-2xl">
        <div className="p-5 border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-950/40">
          <h3 className="text-[11px] font-mono font-bold tracking-widest uppercase text-blue-500 dark:text-blue-400">
            REGIONAL HUB
          </h3>
          <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
            Fulfillment Center
          </p>
        </div>

        <div className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {routes.map((route) => {
            const isActive = route.href === '/hub' 
              ? pathname === '/hub' 
              : pathname.startsWith(route.href);
            return (
              <Link
                key={route.name}
                href={route.href}
                onClick={onClose}
                className={`
                  flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group
                  ${isActive 
                    ? 'bg-blue-500/15 dark:bg-blue-600/30 text-blue-700 dark:text-white font-bold border-l-4 border-blue-600 dark:border-blue-400 shadow-sm' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                  }
                `}
              >
                <route.icon className={`h-4 w-4 shrink-0 transition-colors ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300'}`} />
                <span className="truncate">{route.name}</span>
                {isActive && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400 shadow-sm shrink-0" />
                )}
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-950/60 flex items-center gap-3">
          <div className="relative shrink-0">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-slate-600 to-slate-800 flex items-center justify-center text-white font-bold text-xs shadow-md border border-white/20 uppercase">
              {profileName.charAt(0)}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-emerald-500 dark:bg-emerald-400 border-2 border-white dark:border-slate-950 rounded-full" />
          </div>
          <div className="text-sm truncate">
            <p className="font-bold text-slate-900 dark:text-white truncate">{profileName}</p>
            <p className="text-blue-600 dark:text-blue-400 text-[10px] font-mono font-semibold truncate">
              {designation.replace(/_/g, ' ')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
