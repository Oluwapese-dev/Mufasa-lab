"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Menu, X, Search, Bell, Sparkles, Crown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

interface DashboardShellProps {
  children: React.ReactNode;
  profileName?: string;
  designation?: string;
}

export function DashboardShell({ 
  children,
  profileName = "Unknown User",
  designation = "Staff"
}: DashboardShellProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden text-slate-900 dark:text-slate-100 font-sans antialiased">
      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 dark:bg-slate-950/85 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 flex items-center justify-between px-4 z-40">
        <div className="flex items-center gap-2">
          <span className="text-xl">🦁</span>
          <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
            Mufasa Lab <Crown className="h-3.5 w-3.5 text-amber-400" />
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl transition-colors"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Sidebar overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar container */}
      <div className={`
        fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar 
          onClose={() => setIsMobileMenuOpen(false)} 
          profileName={profileName}
          designation={designation}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Desktop Glass Top Navigation Bar */}
        <header className="hidden md:flex h-16 items-center justify-between px-8 border-b border-slate-200 dark:border-white/10 bg-white/60 dark:bg-slate-950/40 backdrop-blur-2xl shrink-0">
          {/* Search Input */}
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              type="search" 
              placeholder="Search leads, orders, SKUs, customers..." 
              className="pl-9 bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-xs focus:border-purple-500 text-slate-900 dark:text-white rounded-xl placeholder:text-slate-500 shadow-inner"
            />
          </div>

          {/* System Status, Theme Toggle & Profile Bar */}
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 text-[11px] font-semibold px-3 py-1 flex items-center gap-1.5 rounded-full shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              VERA ONLINE
            </Badge>

            {/* Interactive Light / Dark Mode Toggle */}
            <ThemeToggle />

            <button className="relative p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl transition-colors">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-purple-500 rounded-full" />
            </button>

            <div className="h-6 w-px bg-slate-200 dark:bg-white/10" />

            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-purple-600 via-blue-600 to-pink-500 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-purple-500/20 border border-white/20 uppercase">
                {profileName.charAt(0)}
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                  {profileName} <Sparkles className="h-3 w-3 text-purple-400" />
                </p>
                <p className="text-purple-600 dark:text-purple-400 font-mono text-[10px]">
                  {designation.replace(/_/g, ' ')}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto mt-16 md:mt-0 p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
