'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, UserCircle, KeyRound, Mail, ShieldCheck, Crown } from "lucide-react";
import { updateProfile } from "../../app/(dashboard)/settings/profile/actions";
import { AlertModal } from "@/components/ui/alert-modal";

export function ProfileClient({ user, profile }: { user: any, profile: any }) {
  const [isPending, startTransition] = useTransition();
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: "success" | "error";
    title: string;
    message: string;
  }>({ isOpen: false, type: "success", title: "", message: "" });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    startTransition(async () => {
      try {
        await updateProfile(formData);
        setModalState({
          isOpen: true,
          type: "success",
          title: "Profile Updated",
          message: "Your profile information has been successfully saved.",
        });
        // Clear password fields manually since we don't want to reset the whole form
        const form = e.target as HTMLFormElement;
        (form.elements.namedItem("password") as HTMLInputElement).value = "";
        (form.elements.namedItem("password_confirm") as HTMLInputElement).value = "";
      } catch (err: any) {
        setModalState({
          isOpen: true,
          type: "error",
          title: "Update Failed",
          message: err.message || "An error occurred while updating your profile.",
        });
      }
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <AlertModal 
        isOpen={modalState.isOpen}
        onClose={() => setModalState(prev => ({ ...prev, isOpen: false }))}
        type={modalState.type}
        title={modalState.title}
        message={modalState.message}
      />

      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm flex items-center gap-3">
          <UserCircle className="h-8 w-8 text-blue-500" />
          My Profile
        </h2>
        <p className="text-muted-foreground mt-1">Manage your account settings and credentials.</p>
      </div>

      <div className="grid md:grid-cols-[1fr_300px] gap-6 items-start">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="glass-panel border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your basic profile details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input 
                  id="full_name" 
                  name="full_name" 
                  defaultValue={profile.full_name || ""} 
                  placeholder="e.g. Jane Doe"
                  className="bg-white/50 dark:bg-slate-900/50" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input 
                    id="email" 
                    type="email" 
                    defaultValue={user.email || ""} 
                    disabled
                    className="pl-9 bg-slate-100 dark:bg-slate-950 text-slate-500 cursor-not-allowed" 
                  />
                </div>
                <p className="text-[10px] text-slate-400">Email cannot be changed directly. Contact an administrator.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel border-white/20 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <KeyRound className="h-5 w-5" /> Change Password
              </CardTitle>
              <CardDescription>Leave blank if you don't want to change your password.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">New Password</Label>
                <Input 
                  id="password" 
                  name="password" 
                  type="password" 
                  placeholder="Minimum 6 characters"
                  className="bg-white/50 dark:bg-slate-900/50" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password_confirm">Confirm New Password</Label>
                <Input 
                  id="password_confirm" 
                  name="password_confirm" 
                  type="password" 
                  placeholder="Re-type new password"
                  className="bg-white/50 dark:bg-slate-900/50" 
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </form>

        {/* Info Sidebar Panel */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-white/10 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <ShieldCheck className="h-24 w-24" />
            </div>
            <CardContent className="p-6 relative z-10 space-y-4">
              <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-2xl font-bold shadow-inner border-2 border-white/20 mb-4">
                {(profile.full_name || user.email || "?").charAt(0).toUpperCase()}
              </div>
              
              <div>
                <h3 className="font-bold text-lg">{profile.full_name || "Staff Member"}</h3>
                <p className="text-slate-400 text-sm truncate">{user.email}</p>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-3">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">System Role</p>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 text-xs font-semibold">
                    <Crown className="h-3 w-3 text-amber-400" />
                    {profile.role?.replace(/_/g, ' ') || 'STANDARD USER'}
                  </div>
                </div>
                
                {(profile.logistics_partner_id || profile.hub_id) && profile.logistics_partners && (
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Assigned Hub</p>
                    <p className="text-sm font-semibold text-emerald-400">
                      {profile.logistics_partners.company_name}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
