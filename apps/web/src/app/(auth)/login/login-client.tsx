'use client';

import { useState, useTransition } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Lock, Mail, Shield, Loader2, AlertCircle } from "lucide-react";
import { signInAction } from "./actions";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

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

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative font-sans">
      <div className="absolute top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="glass-panel w-full max-w-md p-8 relative z-10 flex flex-col items-center">
        <div className="text-center pb-8 w-full">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center text-white mx-auto mb-5 text-4xl shadow-xl shadow-purple-500/30">
            🦁
          </div>
          <h1 className="vera-gradient-text text-3xl font-extrabold tracking-tight mb-2">Mufasa Lab</h1>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Sign in to your intelligent workspace
          </p>
        </div>

        <div className="w-full space-y-6">
          <Dialog open={!!errorMsg} onOpenChange={(open) => { if (!open) setErrorMsg(''); }}>
            <DialogContent className="sm:max-w-sm bg-white dark:bg-slate-950 border-slate-200 dark:border-white/10 shadow-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  Authentication Failed
                </DialogTitle>
                <DialogDescription className="pt-2 text-base">
                  {errorMsg}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="mt-4">
                <Button onClick={() => setErrorMsg('')} variant="outline" className="w-full">
                  Try Again
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <form onSubmit={handleSignIn} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider ml-1">Work Email</label>
              <div className="relative group">
                <Mail className="h-5 w-5 absolute left-3.5 top-3.5 text-slate-400 group-focus-within:text-purple-400 transition-colors" />
                <Input
                  type="email"
                  placeholder="name@mufasalab.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-11 h-12 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-base focus:border-purple-500 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider ml-1">Password</label>
              <div className="relative group">
                <Lock className="h-5 w-5 absolute left-3.5 top-3.5 text-slate-400 group-focus-within:text-purple-400 transition-colors" />
                <Input
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-11 h-12 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-base focus:border-purple-500 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl transition-all"
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={isPending}
              className="w-full h-12 mt-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:opacity-90 font-bold rounded-xl shadow-lg shadow-purple-500/25 text-white text-base transition-all active:scale-[0.98]"
            >
              {isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Shield className="h-5 w-5 mr-2" />
                  Secure Sign In
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
