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
import { Input } from "@/components/ui/input";
import { Search, UserPlus, Edit2, Trash2, Mail, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { addCustomer, updateCustomer, deleteCustomer } from './actions';
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { calculateRFMSegment } from '@/lib/utils/rfm';

export function CustomersClient({ initialCustomers }: { initialCustomers: any[] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isPending, startTransition] = useTransition();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [state, setState] = useState('');

  const [confirmModalState, setConfirmModalState] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const [alertState, setAlertState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'success' | 'error';
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'success',
  });

  const filteredCustomers = initialCustomers.filter(c => {
    const term = searchQuery.toLowerCase();
    return (
      (c.first_name || '').toLowerCase().includes(term) ||
      (c.last_name || '').toLowerCase().includes(term) ||
      (c.email || '').toLowerCase().includes(term) ||
      (c.phone || '').toLowerCase().includes(term) ||
      (c.whatsapp || '').toLowerCase().includes(term)
    );
  });

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setWhatsapp('');
    setAddress('');
    setState('');
    setEditingId(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (c: any) => {
    setFirstName(c.first_name || '');
    setLastName(c.last_name || '');
    setEmail(c.email || '');
    setPhone(c.phone || '');
    setWhatsapp(c.whatsapp || '');
    setAddress(c.address || '');
    setState(c.state || '');
    setEditingId(c.id);
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName) {
      setAlertState({ isOpen: true, title: 'Validation Error', message: 'First and Last name are required', type: 'error' });
      return;
    }

    startTransition(async () => {
      const data = { first_name: firstName, last_name: lastName, email, phone, whatsapp, address, state };
      let res;
      if (editingId) {
        res = await updateCustomer(editingId, data);
      } else {
        res = await addCustomer(data);
      }
      
      if (res.error) {
        setAlertState({ isOpen: true, title: 'Error', message: res.error, type: 'error' });
      } else {
        setAlertState({ isOpen: true, title: 'Success', message: editingId ? 'Customer updated.' : 'Customer added.', type: 'success' });
        setShowModal(false);
        resetForm();
      }
    });
  };

  const handleDelete = (id: string, name: string) => {
    setConfirmModalState({
      isOpen: true,
      title: 'Delete Customer',
      message: `Are you sure you want to delete ${name}? This action cannot be undone.`,
      onConfirm: () => {
        startTransition(async () => {
          const res = await deleteCustomer(id);
          if (res.error) {
            setAlertState({ isOpen: true, title: 'Error', message: res.error, type: 'error' });
          } else {
            setAlertState({ isOpen: true, title: 'Deleted', message: 'Customer has been removed.', type: 'success' });
          }
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Customers</h2>
        <Button className="gap-2" onClick={openAddModal}>
          <UserPlus className="h-4 w-4" />
          Add Customer
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search customers..." 
            className="pl-8 bg-white/40 dark:bg-black/20" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="border rounded-md glass-panel">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Contact Info</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>RFM Segment</TableHead>
              <TableHead>Joined Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCustomers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                  No customers found.
                </TableCell>
              </TableRow>
            ) : (
              filteredCustomers.map((customer: any) => (
                <TableRow key={customer.id}>
                  <TableCell>
                    <div className="font-medium">{customer.first_name} {customer.last_name}</div>
                    <div className="text-xs text-muted-foreground">{customer.id.split('-')[0]}</div>
                  </TableCell>
                  <TableCell>
                    {customer.email && (
                      <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                        <Mail className="w-3.5 h-3.5" />
                        {customer.email}
                      </div>
                    )}
                    {(customer.phone || customer.whatsapp) && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                        <Phone className="w-3.5 h-3.5" />
                        {customer.phone || customer.whatsapp}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {customer.address || customer.state ? (
                      <div className="flex flex-col gap-1 max-w-[200px]">
                        {customer.address && (
                          <div className="flex items-start gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span className="truncate" title={customer.address}>{customer.address}</span>
                          </div>
                        )}
                        {customer.state && (
                          <div className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded w-fit">
                            {customer.state}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {(() => {
                      const rfm = calculateRFMSegment(customer.last_order_date, customer.total_orders, customer.ltv);
                      return (
                        <div 
                          className="flex items-center gap-1.5 w-fit px-2 py-1 rounded-full text-xs font-semibold"
                          style={{ backgroundColor: `${rfm.color}20`, color: rfm.color }}
                        >
                          <span>{rfm.icon}</span>
                          <span>{rfm.segment}</span>
                        </div>
                      );
                    })()}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(customer.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditModal(customer)}
                        disabled={isPending}
                        className="text-slate-600 border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(customer.id, `${customer.first_name} ${customer.last_name}`)}
                        disabled={isPending}
                        className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md glass-panel border-white/20 shadow-2xl">
            <CardHeader className="border-b border-slate-100 dark:border-white/5 pb-4">
              <div className="flex justify-between items-center">
                <CardTitle>{editingId ? 'Edit Customer' : 'Add New Customer'}</CardTitle>
                <button 
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  ✕
                </button>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">First Name <span className="text-red-500">*</span></label>
                    <Input value={firstName} onChange={e => setFirstName(e.target.value)} required placeholder="John" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Last Name <span className="text-red-500">*</span></label>
                    <Input value={lastName} onChange={e => setLastName(e.target.value)} required placeholder="Doe" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="john@example.com" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Phone</label>
                    <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+234..." />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">WhatsApp</label>
                    <Input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="+234..." />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Address</label>
                  <Input value={address} onChange={e => setAddress(e.target.value)} placeholder="Full street address..." />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">State / Region</label>
                  <select 
                    value={state} 
                    onChange={e => setState(e.target.value)} 
                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white/50 dark:bg-slate-900/50 px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:ring-offset-slate-950 dark:focus-visible:ring-slate-300"
                  >
                    <option value="" disabled>Select State</option>
                    {[
                      "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", 
                      "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT", "Gombe", "Imo", 
                      "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", 
                      "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
                    ].map(s => (
                      <option key={s} value={s} className="bg-white dark:bg-slate-900">{s}</option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-white/5">
                  <Button type="button" variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
                  <Button type="submit" disabled={isPending}>{editingId ? 'Save Changes' : 'Add Customer'}</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Confirm Modal */}
      <ConfirmModal 
        isOpen={confirmModalState.isOpen}
        onCancel={() => setConfirmModalState(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModalState.onConfirm}
        title={confirmModalState.title}
        message={confirmModalState.message}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        isDestructive={true}
      />

      {/* Alert Glass Modal */}
      {alertState.isOpen && (
        <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-sm glass-panel backdrop-blur-xl border border-white/20 dark:border-slate-700 shadow-2xl">
            <CardContent className="pt-6 pb-6 flex flex-col items-center text-center">
              {alertState.type === 'success' ? (
                <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center mb-4">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center">✓</div>
                </div>
              ) : (
                <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-500/20 flex items-center justify-center mb-4">
                  <div className="w-6 h-6 text-rose-600 dark:text-rose-400 font-bold text-xl flex items-center justify-center">!</div>
                </div>
              )}
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{alertState.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">{alertState.message}</p>
              <Button 
                onClick={() => setAlertState(prev => ({ ...prev, isOpen: false }))}
                className="w-full"
                variant={alertState.type === 'success' ? 'default' : 'destructive'}
              >
                Okay
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
