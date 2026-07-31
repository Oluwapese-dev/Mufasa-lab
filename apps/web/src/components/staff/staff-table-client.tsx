'use client';

import { useState, useTransition } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mail, ShieldCheck, UserPlus, Trash2, Loader2, Edit } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addStaffMember, deleteStaffMember, updateStaffRole } from '@/app/(dashboard)/staff/actions';
import { useRouter } from 'next/navigation';
import { StaffProfile } from '@mufasa/shared';
import { ConfirmModal } from "@/components/ui/confirm-modal";

const ROLES = [
  'SUPER_ADMIN',
  'OPERATIONS_MANAGER',
  'WAREHOUSE_MANAGER',
  'INVENTORY_CLERK',
  'CALL_CENTER_AGENT',
  'CALL_CENTER_SUPERVISOR',
  'LOGISTICS_COORDINATOR',
  'DELIVERY_DRIVER',
];

export function StaffTableClient({ initialStaff }: { initialStaff: StaffProfile[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<StaffProfile>>({
    role: 'CALL_CENTER_AGENT'
  });

  const [confirmModalState, setConfirmModalState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        await addStaffMember(formData as StaffProfile);
        setIsOpen(false);
        setFormData({ role: 'CALL_CENTER_AGENT' });
        router.refresh();
      } catch (err) {
        console.error(err);
      }
    });
  };

  const handleDelete = (id: string | undefined) => {
    if(!id) return;
    setConfirmModalState({
      isOpen: true,
      title: "Remove Staff Member",
      message: "Are you sure you want to remove this staff member?",
      onConfirm: () => {
        startTransition(async () => {
          try {
            await deleteStaffMember(id);
            router.refresh();
          } catch (err) {
            console.error(err);
          }
        });
      }
    });
  };

  return (
    <div className="space-y-4">
      <ConfirmModal
        isOpen={confirmModalState.isOpen}
        title={confirmModalState.title}
        message={confirmModalState.message}
        onConfirm={() => {
          confirmModalState.onConfirm();
          setConfirmModalState(prev => ({ ...prev, isOpen: false }));
        }}
        onCancel={() => setConfirmModalState(prev => ({ ...prev, isOpen: false }))}
      />
      <div className="flex justify-end">
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger render={<Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg flex items-center gap-2" />}>
            <UserPlus className="h-4 w-4" /> Invite Staff Member
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] glass-panel border-white/20">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white">Add Staff Member</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input 
                  id="full_name" 
                  value={formData.full_name || ''}
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                  required
                  className="bg-white/50 dark:bg-slate-900/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                  className="bg-white/50 dark:bg-slate-900/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input 
                  id="phone" 
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="bg-white/50 dark:bg-slate-900/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Input 
                  id="department" 
                  value={formData.department || ''}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  className="bg-white/50 dark:bg-slate-900/50"
                />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select 
                  value={formData.role} 
                  onValueChange={(val: any) => setFormData({...formData, role: val})}
                >
                  <SelectTrigger className="bg-white/50 dark:bg-slate-900/50">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map(r => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={isPending}>
                {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Save Member
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {initialStaff.length === 0 ? (
          <p className="text-center text-slate-500 py-8">No staff members found.</p>
        ) : (
          initialStaff.map((member) => (
            <div key={member.id} className="flex items-center justify-between p-4 rounded-xl bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 transition-all hover:bg-white/60 dark:hover:bg-slate-800/60 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold shadow-md">
                  {member.full_name?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{member.full_name}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <Mail className="h-3 w-3" /> {member.email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6 text-right">
                <div className="hidden sm:block">
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20 font-mono text-xs">{member.role}</Badge>
                  {member.department && <p className="text-xs text-slate-400 mt-1">{member.department}</p>}
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                  onClick={() => handleDelete(member.id)}
                  disabled={isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
