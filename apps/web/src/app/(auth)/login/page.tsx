import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, Mail, Shield } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />

      <Card className="w-full max-w-md bg-white/5 border-white/10 backdrop-blur-2xl text-white shadow-2xl relative z-10">
        <CardHeader className="text-center pb-2">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white mx-auto mb-2 text-2xl">
            🦁
          </div>
          <CardTitle className="text-2xl font-bold">Mufasa Lab Portal</CardTitle>
          <p className="text-xs text-slate-400">Sign in to access your role-based dashboard</p>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-300">Work Email</label>
              <div className="relative mt-1">
                <Mail className="h-4 w-4 absolute left-3 top-3 text-slate-500" />
                <input
                  type="email"
                  placeholder="admin@mufasalab.com"
                  className="w-full pl-9 p-2.5 rounded-xl bg-white/5 border border-white/10 text-sm outline-none focus:border-purple-500 text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300">Password</label>
              <div className="relative mt-1">
                <Lock className="h-4 w-4 absolute left-3 top-3 text-slate-500" />
                <input
                  type="password"
                  placeholder="••••••••••••"
                  className="w-full pl-9 p-2.5 rounded-xl bg-white/5 border border-white/10 text-sm outline-none focus:border-purple-500 text-white"
                />
              </div>
            </div>
          </div>

          <Link href="/">
            <Button className="w-full py-5 bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 font-bold rounded-xl shadow-lg mt-2">
              Sign In to Dashboard
            </Button>
          </Link>

          <div className="text-center pt-2">
            <p className="text-xs text-slate-500">Protected by Supabase Auth & Role-Based Access Control</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
