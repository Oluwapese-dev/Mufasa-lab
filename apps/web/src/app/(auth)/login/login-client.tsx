'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock, Mail, Shield, PhoneCall, Truck, Warehouse, UserCheck, Loader2 } from "lucide-react";
import { signInAction, demoLoginAction } from "./actions";

export function LoginClient() {
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    startTransition(async () => {
      const formData = new FormData();
      formData.append('email', email);
      formData.append('password', password);
      const res = await signInAction(formData);
      if (res?.error) {
        setErrorMsg(res.error);
      }
    });
  };

  const handleDemoLogin = (role: string, demoEmail: string) => {
    startTransition(async () => {
      await demoLoginAction(role, demoEmail);
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Glow Accents */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />

      <Card className="w-full max-w-md bg-white/5 border-white/10 backdrop-blur-2xl text-white shadow-2xl relative z-10">
        <CardHeader className="text-center pb-2">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white mx-auto mb-3 text-3xl shadow-lg shadow-purple-500/20">
            🦁
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Mufasa Lab Portal</CardTitle>
          <CardDescription className="text-xs text-slate-400 mt-1">
            Sign in to access your role-based CRM & Fulfillment workspace
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5 pt-4">
          {errorMsg && (
            <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Work Email</label>
              <div className="relative">
                <Mail className="h-4 w-4 absolute left-3 top-3 text-slate-500" />
                <Input
                  type="email"
                  placeholder="agent@mufasalab.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 bg-white/5 border-white/10 text-sm focus:border-purple-500 text-white placeholder:text-slate-600"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Password</label>
              <div className="relative">
                <Lock className="h-4 w-4 absolute left-3 top-3 text-slate-500" />
                <Input
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 bg-white/5 border-white/10 text-sm focus:border-purple-500 text-white placeholder:text-slate-600"
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={isPending}
              className="w-full py-5 bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 font-bold rounded-xl shadow-lg text-white"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Shield className="h-4 w-4 mr-2" />}
              Sign In to Workspace
            </Button>
          </form>

          {/* Quick Demo Role Switcher */}
          <div className="pt-4 border-t border-white/10 space-y-2">
            <p className="text-[11px] font-semibold text-slate-400 text-center uppercase tracking-wider">
              ⚡ Instant Demo Role Login Shortcuts
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button 
                variant="outline"
                size="sm"
                className="bg-white/5 border-white/10 hover:bg-white/10 text-slate-200 text-xs justify-start"
                onClick={() => handleDemoLogin('CALL_CENTER_AGENT', 'agent@mufasalab.com')}
                disabled={isPending}
              >
                <PhoneCall className="h-3.5 w-3.5 mr-2 text-amber-400" /> Call Agent
              </Button>
              <Button 
                variant="outline"
                size="sm"
                className="bg-white/5 border-white/10 hover:bg-white/10 text-slate-200 text-xs justify-start"
                onClick={() => handleDemoLogin('DELIVERY_DRIVER', 'driver@mufasalab.com')}
                disabled={isPending}
              >
                <Truck className="h-3.5 w-3.5 mr-2 text-blue-400" /> Driver
              </Button>
              <Button 
                variant="outline"
                size="sm"
                className="bg-white/5 border-white/10 hover:bg-white/10 text-slate-200 text-xs justify-start"
                onClick={() => handleDemoLogin('WAREHOUSE_MANAGER', 'warehouse@mufasalab.com')}
                disabled={isPending}
              >
                <Warehouse className="h-3.5 w-3.5 mr-2 text-emerald-400" /> Warehouse
              </Button>
              <Button 
                variant="outline"
                size="sm"
                className="bg-white/5 border-white/10 hover:bg-white/10 text-slate-200 text-xs justify-start"
                onClick={() => handleDemoLogin('SUPER_ADMIN', 'admin@mufasalab.com')}
                disabled={isPending}
              >
                <UserCheck className="h-3.5 w-3.5 mr-2 text-purple-400" /> Super Admin
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
