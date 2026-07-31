'use client';

import { useState, useTransition } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Search, Plus, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { addLogisticsPartner, updateLogisticsPartnerStatus, deleteLogisticsPartner } from '@/app/(dashboard)/logistics/actions';
import { Badge } from "@/components/ui/badge";
import { ConfirmModal } from "@/components/ui/confirm-modal";

const STATUSES = ['ACTIVE', 'INACTIVE', 'SUSPENDED'];

export function LogisticsTableClient({ initialPartners }: { initialPartners: any[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formData, setFormData] = useState({
    company_name: '', region: '', contact_name: '', contact_phone: '', contact_email: '', status: 'ACTIVE' as const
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

  const filteredPartners = initialPartners.filter((p) => {
    const searchString = `${p.company_name} ${p.region} ${p.contact_name}`.toLowerCase();
    return searchString.includes(searchQuery.toLowerCase());
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        await addLogisticsPartner(formData);
        setIsAddOpen(false);
        setFormData({ company_name: '', region: '', contact_name: '', contact_phone: '', contact_email: '', status: 'ACTIVE' as const });
        router.refresh();
      } catch (err) {
        console.error(err);
      }
    });
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    startTransition(async () => {
      await updateLogisticsPartnerStatus(id, newStatus);
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    setConfirmModalState({
      isOpen: true,
      title: "Delete Logistics Partner",
      message: "Are you sure you want to delete this logistics partner? This action cannot be undone.",
      onConfirm: () => {
        startTransition(async () => {
          await deleteLogisticsPartner(id);
          router.refresh();
        });
      }
    });
  };

  return (
    <div className="space-y-6">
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
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">Logistics Partners</h2>
        <Button onClick={() => setIsAddOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 backdrop-blur-md transition-all">
          <Plus className="mr-2 h-4 w-4" /> Add Partner
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative w-full max-w-sm shadow-sm rounded-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search partners or regions..." 
            className="pl-8 bg-white/40 dark:bg-slate-900/40 backdrop-blur-3xl border-white/60 dark:border-white/10 focus-visible:ring-blue-500/50 transition-all" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="glass-panel overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-100/50 dark:bg-slate-800/30">
            <TableRow className="border-b border-slate-200 dark:border-white/10 hover:bg-transparent">
              <TableHead className="text-slate-600 dark:text-slate-300">Company Name</TableHead>
              <TableHead className="text-slate-600 dark:text-slate-300">Region</TableHead>
              <TableHead className="text-slate-600 dark:text-slate-300">Contact Person</TableHead>
              <TableHead className="text-slate-600 dark:text-slate-300">Status</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!filteredPartners || filteredPartners.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No logistics partners found.
                </TableCell>
              </TableRow>
            ) : (
              filteredPartners.map((p: any) => (
                <TableRow 
                  key={p.id} 
                  className="group hover:bg-white/50 dark:hover:bg-slate-800/40 border-b border-slate-100 dark:border-white/5 transition-all"
                >
                  <TableCell className="font-medium text-slate-700 dark:text-slate-200">
                    {p.company_name}
                  </TableCell>
                  <TableCell className="text-slate-600 dark:text-slate-300">
                    {p.region}
                  </TableCell>
                  <TableCell className="text-slate-600 dark:text-slate-300">
                    {p.contact_name || 'N/A'}<br/>
                    <span className="text-xs text-muted-foreground">{p.contact_phone}</span>
                  </TableCell>
                  <TableCell>
                    <select className="bg-transparent text-sm p-1 rounded-md border border-transparent hover:border-slate-300 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer font-medium text-slate-700 dark:text-slate-200 text-slate-900 dark:text-white"
                      value={p.status}
                      onChange={(e) => handleStatusChange(p.id, e.target.value)}
                      disabled={isPending}
                    >
                      {STATUSES.map(s => (
                        <option key={s} value={s} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">{s}</option>
                      ))}
                    </select>
                    {isPending && <Loader2 className="inline h-3 w-3 ml-2 animate-spin text-muted-foreground" />}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                     <Button 
                        variant="ghost" 
                        size="sm" 
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30"
                        onClick={() => handleDelete(p.id)}
                        disabled={isPending}
                     >
                       Delete
                     </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="glass-panel border-white/20 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl text-slate-900 dark:text-white">Add Logistics Partner</DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400">
              Register a new local or regional delivery partner.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Company Name</label>
                <Input 
                  required 
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.company_name} 
                  onChange={e => setFormData({...formData, company_name: e.target.value})} 
                />
              </div>
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Region / Coverage Area</label>
                <Input 
                  required
                  placeholder="e.g. Lagos, Abuja, South West"
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.region} 
                  onChange={e => setFormData({...formData, region: e.target.value})} 
                />
              </div>
              <div className="space-y-2 col-span-2 border-t border-white/10 pt-2 mt-2">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Contact Details</h4>
              </div>
              <div className="space-y-2 col-span-2">
                <label className="text-xs text-muted-foreground">Contact Name</label>
                <Input 
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.contact_name} 
                  onChange={e => setFormData({...formData, contact_name: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground">Phone Number</label>
                <Input 
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.contact_phone} 
                  onChange={e => setFormData({...formData, contact_phone: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground">Email Address</label>
                <Input 
                  type="email"
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.contact_email} 
                  onChange={e => setFormData({...formData, contact_email: e.target.value})} 
                />
              </div>
            </div>
            <div className="pt-4 flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)} disabled={isPending}>Cancel</Button>
              <Button type="submit" disabled={isPending} className="bg-blue-600 text-white hover:bg-blue-700">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save Partner
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
