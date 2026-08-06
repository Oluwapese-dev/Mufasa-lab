'use client';

import { useState, useTransition } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Mail, 
  ShieldCheck, 
  UserPlus, 
  Trash2, 
  Loader2, 
  Edit3, 
  Key, 
  Phone, 
  Building, 
  MapPin, 
  Check, 
  Copy, 
  Eye, 
  EyeOff, 
  Sparkles, 
  Search,
  Filter,
  RefreshCw,
  AlertCircle
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { createStaffMember, updateStaffMember, deleteStaffMember } from '@/app/(dashboard)/staff/actions';
import { useRouter } from 'next/navigation';
import { StaffProfile } from '@mufasa/shared';
import { ConfirmModal } from "@/components/ui/confirm-modal";

const ROLES = [
  { id: 'SUPER_ADMIN', label: 'Super Admin', desc: 'Full system control & configs' },
  { id: 'OPERATIONS_MANAGER', label: 'Operations Manager', desc: 'Analytics & ops oversight' },
  { id: 'WAREHOUSE_MANAGER', label: 'Warehouse Manager', desc: 'Inventory & stock control' },
  { id: 'HUB_MANAGER', label: 'Hub Manager', desc: 'Regional fulfillment & dispatch' },
  { id: 'CALL_CENTER_AGENT', label: 'Call Center Agent', desc: 'Leads, dialer & orders' },
  { id: 'CALL_CENTER_SUPERVISOR', label: 'Call Center Supervisor', desc: 'Agent queue & scripts' },
  { id: 'DELIVERY_DRIVER', label: 'Delivery Driver', desc: 'Mobile app & POD capture' },
  { id: 'FINANCE_ACCOUNTANT', label: 'Finance / Accountant', desc: 'COD & remittances' },
];

interface LogisticsPartner {
  id: string;
  company_name: string;
  region: string;
}

export function StaffTableClient({ 
  initialStaff, 
  hubs = [] 
}: { 
  initialStaff: (StaffProfile & { created_at?: string })[];
  hubs?: LogisticsPartner[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Create Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'CALL_CENTER_AGENT',
    phone: '',
    department: 'Sales & Support',
    logistics_partner_id: 'NONE',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Success Credential Modal State
  const [createdCredential, setCreatedCredential] = useState<{
    full_name: string;
    email: string;
    role: string;
    password?: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Edit Modal State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [editFormData, setEditFormData] = useState({
    full_name: '',
    email: '',
    role: 'CALL_CENTER_AGENT',
    phone: '',
    department: '',
    logistics_partner_id: 'NONE',
    new_password: '',
  });
  const [editError, setEditError] = useState<string | null>(null);

  // Delete Confirm Modal State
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

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';
    let pwd = '';
    for (let i = 0; i < 10; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  };

  const handleOpenCreate = () => {
    setCreateFormData({
      full_name: '',
      email: '',
      password: generateRandomPassword(),
      role: 'CALL_CENTER_AGENT',
      phone: '',
      department: 'Sales & Support',
      logistics_partner_id: 'NONE',
    });
    setCreateError(null);
    setShowPassword(true);
    setIsCreateOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    startTransition(async () => {
      try {
        const result = await createStaffMember({
          full_name: createFormData.full_name,
          email: createFormData.email,
          password: createFormData.password,
          role: createFormData.role as any,
          phone: createFormData.phone || null,
          department: createFormData.department || null,
          hub_id: createFormData.logistics_partner_id && createFormData.logistics_partner_id !== 'NONE' ? createFormData.logistics_partner_id : null,
        });

        if (!result.success) {
          setCreateError(result.error || 'Failed to create staff member.');
          return;
        }

        setIsCreateOpen(false);
        setCreatedCredential({
          full_name: createFormData.full_name,
          email: createFormData.email,
          role: createFormData.role,
          password: createFormData.password,
        });
        router.refresh();
      } catch (err: any) {
        console.error(err);
        setCreateError(err.message || 'An unexpected error occurred.');
      }
    });
  };

  const handleOpenEdit = (member: any) => {
    setEditingStaff(member);
    setEditFormData({
      full_name: member.full_name || '',
      email: member.email || '',
      role: member.role || 'CALL_CENTER_AGENT',
      phone: member.phone || '',
      department: member.department || '',
      logistics_partner_id: member.logistics_partner_id || 'NONE',
      new_password: '',
    });
    setEditError(null);
    setIsEditOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;
    setEditError(null);
    startTransition(async () => {
      try {
        const result = await updateStaffMember({
          id: editingStaff.id,
          full_name: editFormData.full_name,
          role: editFormData.role as any,
          phone: editFormData.phone || null,
          department: editFormData.department || null,
          hub_id: editFormData.logistics_partner_id && editFormData.logistics_partner_id !== 'NONE' ? editFormData.logistics_partner_id : null,
          password: editFormData.new_password || undefined,
        });

        if (!result.success) {
          setEditError(result.error || 'Failed to update staff profile.');
          return;
        }

        setIsEditOpen(false);
        setEditingStaff(null);
        router.refresh();
      } catch (err: any) {
        console.error(err);
        setEditError(err.message || 'Failed to update staff profile.');
      }
    });
  };

  const handleDelete = (member: any) => {
    if (!member?.id) return;
    setConfirmModalState({
      isOpen: true,
      title: "Remove Staff Member",
      message: `Are you sure you want to permanently remove ${member.full_name} (${member.email}) and revoke all platform access?`,
      onConfirm: () => {
        startTransition(async () => {
          try {
            const result = await deleteStaffMember(member.id);
            if (!result.success) {
              console.error(result.error);
            }
            router.refresh();
          } catch (err) {
            console.error(err);
          }
        });
      }
    });
  };

  const copyCredentials = () => {
    if (!createdCredential) return;
    const text = `ðŸ¦ Mufasa Botanics Platform Access\nName: ${createdCredential.full_name}\nEmail: ${createdCredential.email}\nPassword: ${createdCredential.password}\nRole: ${createdCredential.role}\nLogin URL: ${window.location.origin}/login`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Filter staff list
  const filteredStaff = initialStaff.filter(member => {
    const matchesSearch = 
      (member.full_name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (member.email?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (member.role?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (member.department?.toLowerCase() || '').includes(searchQuery.toLowerCase());

    const matchesRole = roleFilter === 'ALL' || member.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-500/40';
      case 'OPERATIONS_MANAGER':
        return 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/40';
      case 'WAREHOUSE_MANAGER':
        return 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/40';
      case 'HUB_MANAGER':
        return 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/40';
      case 'CALL_CENTER_AGENT':
        return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/40';
      case 'CALL_CENTER_SUPERVISOR':
        return 'bg-teal-500/15 text-teal-600 dark:text-teal-300 border-teal-500/40';
      case 'DELIVERY_DRIVER':
        return 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/40';
      case 'FINANCE_ACCOUNTANT':
        return 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/40';
      default:
        return 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/40';
    }
  };

  return (
    <div className="space-y-5">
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

      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search staff by name, email, department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-white/60 dark:bg-slate-900/60 border-slate-200 dark:border-white/10 rounded-xl text-foreground"
            />
          </div>
          <Select value={roleFilter} onValueChange={(val) => setRoleFilter(val || 'ALL')}>
            <SelectTrigger className="w-[180px] bg-white/60 dark:bg-slate-900/60 border-slate-200 dark:border-white/10 rounded-xl text-xs font-semibold">
              <Filter className="h-3.5 w-3.5 mr-1 text-slate-400" />
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-white/20 shadow-2xl p-1.5 min-w-[200px]">
              <SelectItem value="ALL" className="text-white hover:bg-purple-600 focus:bg-purple-600 text-sm font-medium">
                All Roles ({initialStaff.length})
              </SelectItem>
              {ROLES.map(r => (
                <SelectItem key={r.id} value={r.id} className="text-white hover:bg-purple-600 focus:bg-purple-600 text-sm font-medium">
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button 
          onClick={handleOpenCreate}
          className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg shadow-purple-500/20 rounded-xl font-bold flex items-center gap-2 h-10 px-4"
        >
          <UserPlus className="h-4 w-4" /> Create New Staff
        </Button>
      </div>

      {/* 1. CREATE STAFF MODAL */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-[500px] glass-panel border-white/20 shadow-2xl p-6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-purple-600" /> Create Complete Staff Profile
            </DialogTitle>
            <p className="text-xs text-slate-500">
              Create official login credentials and configure permissions in one step.
            </p>
          </DialogHeader>

          {createError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
              <span>{createError}</span>
            </div>
          )}

          <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Full Name *</Label>
                <Input 
                  placeholder="e.g. John Doe"
                  value={createFormData.full_name}
                  onChange={(e) => setCreateFormData({...createFormData, full_name: e.target.value})}
                  required
                  className="bg-white/60 dark:bg-black/40 border-slate-200 dark:border-white/10 rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Email Address *</Label>
                <Input 
                  type="email"
                  placeholder="staff@mufasalab.com"
                  value={createFormData.email}
                  onChange={(e) => setCreateFormData({...createFormData, email: e.target.value})}
                  required
                  className="bg-white/60 dark:bg-black/40 border-slate-200 dark:border-white/10 rounded-xl text-sm"
                />
              </div>
            </div>

            {/* Password with Generator */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Login Password *</Label>
                <button
                  type="button"
                  onClick={() => setCreateFormData({...createFormData, password: generateRandomPassword()})}
                  className="text-[11px] font-bold text-purple-600 hover:text-purple-700 dark:text-purple-400 flex items-center gap-1"
                >
                  <Sparkles className="h-3 w-3" /> Auto-generate
                </button>
              </div>
              <div className="relative">
                <Input 
                  type={showPassword ? "text" : "password"}
                  placeholder="Min. 6 characters"
                  value={createFormData.password}
                  onChange={(e) => setCreateFormData({...createFormData, password: e.target.value})}
                  required
                  minLength={6}
                  className="bg-white/60 dark:bg-black/40 border-slate-200 dark:border-white/10 rounded-xl text-sm pr-10 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Role Selector */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Assigned System Role *</Label>
              <Select 
                value={createFormData.role} 
                onValueChange={(val: any) => setCreateFormData({...createFormData, role: val || 'CALL_CENTER_AGENT'})}
              >
                <SelectTrigger className="bg-white/60 dark:bg-black/40 border-slate-200 dark:border-white/10 rounded-xl text-sm font-semibold">
                  <SelectValue placeholder="Select staff role" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/20 shadow-2xl p-1.5 min-w-[320px]">
                  {ROLES.map(r => (
                    <SelectItem key={r.id} value={r.id} className="text-white hover:bg-purple-600 focus:bg-purple-600 py-2">
                      <div className="flex flex-col text-left">
                        <span className="font-bold text-sm text-white">{r.label}</span>
                        <span className="text-xs text-slate-300 font-normal">{r.desc}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Optional Assigned Logistics Hub (if Hub Manager or Driver) */}
            {(createFormData.role === 'HUB_MANAGER' || createFormData.role === 'DELIVERY_DRIVER') && (
              <div className="space-y-1.5 p-3 rounded-xl bg-purple-500/10 border border-purple-500/30">
                <Label className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> Assigned Regional Hub / Logistics Partner
                </Label>
                <Select 
                  value={createFormData.logistics_partner_id} 
                  onValueChange={(val: any) => setCreateFormData({...createFormData, logistics_partner_id: val || 'NONE'})}
                >
                  <SelectTrigger className="bg-white/60 dark:bg-black/40 border-purple-300 dark:border-white/10 rounded-xl text-xs font-semibold">
                    <SelectValue placeholder="Select regional hub" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/20 shadow-2xl p-1.5 min-w-[280px]">
                    <SelectItem value="NONE" className="text-white hover:bg-purple-600 focus:bg-purple-600 text-sm font-medium">
                      None / Floating Agent
                    </SelectItem>
                    {hubs.map(h => (
                      <SelectItem key={h.id} value={h.id} className="text-white hover:bg-purple-600 focus:bg-purple-600 text-sm font-medium">
                        {h.company_name} ({h.region})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Phone Number</Label>
                <Input 
                  placeholder="080XXXXXXXX"
                  value={createFormData.phone}
                  onChange={(e) => setCreateFormData({...createFormData, phone: e.target.value})}
                  className="bg-white/60 dark:bg-black/40 border-slate-200 dark:border-white/10 rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Department</Label>
                <Input 
                  placeholder="e.g. Sales, Logistics"
                  value={createFormData.department}
                  onChange={(e) => setCreateFormData({...createFormData, department: e.target.value})}
                  className="bg-white/60 dark:bg-black/40 border-slate-200 dark:border-white/10 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsCreateOpen(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-xl"
                disabled={isPending}
              >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Create Staff Account
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* 2. CREDENTIALS CREATED SUCCESS MODAL */}
      <Dialog open={!!createdCredential} onOpenChange={(open) => !open && setCreatedCredential(null)}>
        <DialogContent className="sm:max-w-[450px] glass-panel border-white/20 shadow-2xl p-6 rounded-2xl">
          <DialogHeader>
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/20 text-emerald-600 flex items-center justify-center mb-2 mx-auto">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <DialogTitle className="text-xl font-extrabold text-center text-slate-900 dark:text-white">
              Staff Account Created!
            </DialogTitle>
            <p className="text-xs text-center text-slate-500">
              The staff member can now log in immediately with these credentials:
            </p>
          </DialogHeader>

          {createdCredential && (
            <div className="p-4 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 space-y-2.5 my-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-semibold">Name:</span>
                <span className="font-bold text-slate-900 dark:text-white">{createdCredential.full_name}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-semibold">Email:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{createdCredential.email}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-semibold">Role:</span>
                <Badge variant="outline" className={`font-mono text-[10px] ${getRoleBadgeStyle(createdCredential.role)}`}>
                  {createdCredential.role}
                </Badge>
              </div>
              <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200 dark:border-white/10">
                <span className="text-slate-500 font-semibold">Password:</span>
                <span className="font-mono font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">
                  {createdCredential.password}
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 pt-2">
            <Button 
              onClick={copyCredentials} 
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl flex items-center justify-center gap-2"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied Credentials!" : "Copy Login Info"}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setCreatedCredential(null)}
              className="w-full rounded-xl"
            >
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 3. EDIT STAFF MODAL */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[480px] glass-panel border-white/20 shadow-2xl p-6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Edit3 className="h-5 w-5 text-indigo-600" /> Edit Staff Profile & Role
            </DialogTitle>
            <p className="text-xs text-slate-500">
              Update role permissions, assigned hubs, or reset access password.
            </p>
          </DialogHeader>

          {editError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
              <span>{editError}</span>
            </div>
          )}

          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Full Name</Label>
              <Input 
                value={editFormData.full_name}
                onChange={(e) => setEditFormData({...editFormData, full_name: e.target.value})}
                required
                className="bg-white/60 dark:bg-black/40 border-slate-200 dark:border-white/10 rounded-xl text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Email Address (Read-only)</Label>
              <Input 
                value={editFormData.email}
                disabled
                className="bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-white/10 rounded-xl text-sm opacity-70"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">System Role</Label>
              <Select 
                value={editFormData.role} 
                onValueChange={(val: any) => setEditFormData({...editFormData, role: val || 'CALL_CENTER_AGENT'})}
              >
                <SelectTrigger className="bg-white/60 dark:bg-black/40 border-slate-200 dark:border-white/10 rounded-xl text-sm font-semibold">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/20 shadow-2xl p-1.5 min-w-[320px]">
                  {ROLES.map(r => (
                    <SelectItem key={r.id} value={r.id} className="text-white hover:bg-purple-600 focus:bg-purple-600 py-2">
                      <div className="flex flex-col text-left">
                        <span className="font-bold text-sm text-white">{r.label}</span>
                        <span className="text-xs text-slate-300 font-normal">{r.desc}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(editFormData.role === 'HUB_MANAGER' || editFormData.role === 'DELIVERY_DRIVER') && (
              <div className="space-y-1.5 p-3 rounded-xl bg-purple-500/10 border border-purple-500/30">
                <Label className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> Assigned Regional Hub / Logistics Partner
                </Label>
                <Select 
                  value={editFormData.logistics_partner_id} 
                  onValueChange={(val: any) => setEditFormData({...editFormData, logistics_partner_id: val || 'NONE'})}
                >
                  <SelectTrigger className="bg-white/60 dark:bg-black/40 border-purple-300 dark:border-white/10 rounded-xl text-xs font-semibold">
                    <SelectValue placeholder="Select regional hub" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/20 shadow-2xl p-1.5 min-w-[280px]">
                    <SelectItem value="NONE" className="text-white hover:bg-purple-600 focus:bg-purple-600 text-sm font-medium">
                      None / Floating
                    </SelectItem>
                    {hubs.map(h => (
                      <SelectItem key={h.id} value={h.id} className="text-white hover:bg-purple-600 focus:bg-purple-600 text-sm font-medium">
                        {h.company_name} ({h.region})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Phone</Label>
                <Input 
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({...editFormData, phone: e.target.value})}
                  className="bg-white/60 dark:bg-black/40 border-slate-200 dark:border-white/10 rounded-xl text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Department</Label>
                <Input 
                  value={editFormData.department}
                  onChange={(e) => setEditFormData({...editFormData, department: e.target.value})}
                  className="bg-white/60 dark:bg-black/40 border-slate-200 dark:border-white/10 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <Label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Reset Password (Optional)</Label>
              <Input 
                type="password"
                placeholder="Leave blank to keep unchanged"
                value={editFormData.new_password}
                onChange={(e) => setEditFormData({...editFormData, new_password: e.target.value})}
                minLength={6}
                className="bg-white/60 dark:bg-black/40 border-slate-200 dark:border-white/10 rounded-xl text-sm"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsEditOpen(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl"
                disabled={isPending}
              >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Save Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* 4. STAFF DIRECTORY CARDS */}
      <div className="space-y-3">
        {filteredStaff.length === 0 ? (
          <div className="text-center py-12 rounded-2xl bg-white/20 dark:bg-slate-900/20 border border-white/10">
            <p className="text-sm font-semibold text-slate-500">No staff members match your filter criteria.</p>
          </div>
        ) : (
          filteredStaff.map((member) => {
            const assignedHub = hubs.find(h => h.id === (member as any).logistics_partner_id);
            return (
              <div 
                key={member.id} 
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-white/50 dark:bg-slate-900/40 border border-white/20 dark:border-white/5 hover:bg-white/80 dark:hover:bg-slate-900/70 transition-all shadow-sm gap-4"
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center text-white font-extrabold shadow-md border border-white/20 shrink-0">
                    {member.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-slate-900 dark:text-white truncate text-sm sm:text-base">
                        {member.full_name}
                      </p>
                      <Badge variant="outline" className={`font-mono text-[10px] py-0 px-2 rounded-md ${getRoleBadgeStyle(member.role)}`}>
                        {member.role}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-4 flex-wrap text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1 truncate">
                        <Mail className="h-3 w-3 text-slate-400 shrink-0" /> {member.email}
                      </span>
                      {member.phone && (
                        <span className="flex items-center gap-1 truncate">
                          <Phone className="h-3 w-3 text-slate-400 shrink-0" /> {member.phone}
                        </span>
                      )}
                      {member.department && (
                        <span className="flex items-center gap-1 truncate">
                          <Building className="h-3 w-3 text-slate-400 shrink-0" /> {member.department}
                        </span>
                      )}
                      {assignedHub && (
                        <span className="flex items-center gap-1 font-semibold text-purple-600 dark:text-purple-400 truncate">
                          <MapPin className="h-3 w-3 shrink-0" /> Hub: {assignedHub.company_name} ({assignedHub.region})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="h-9 px-3 rounded-xl border-slate-200 dark:border-white/10 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-semibold flex items-center gap-1.5"
                    onClick={() => handleOpenEdit(member)}
                    disabled={isPending}
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </Button>

                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 rounded-xl text-rose-500 hover:text-rose-700 hover:bg-rose-500/10 dark:hover:bg-rose-500/20"
                    onClick={() => handleDelete(member)}
                    disabled={isPending}
                    title="Remove Staff"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
