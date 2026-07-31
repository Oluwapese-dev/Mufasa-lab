'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MapPin, Building2, Phone, Mail, Plus, Trash2, CheckCircle2, Clock, Search, ShieldCheck, Edit2 } from 'lucide-react';
import { addLogisticsPartner, updateLogisticsPartnerStatus, deleteLogisticsPartner, editLogisticsPartner } from '@/app/(dashboard)/logistics/actions';
import { useRouter } from 'next/navigation';

export function RegionsClient({ partners }: { partners: any[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState('');
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [companyName, setCompanyName] = useState('');
  const [region, setRegion] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  const filteredPartners = partners.filter(p => 
    p.company_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setCompanyName('');
    setRegion('');
    setContactName('');
    setContactPhone('');
    setContactEmail('');
    setEditingId(null);
  };

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !region) {
      alert("Company Name and Region are required.");
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('company_name', companyName);
      formData.append('region', region);
      formData.append('contact_name', contactName);
      formData.append('contact_phone', contactPhone);
      formData.append('contact_email', contactEmail);

      const result = await addLogisticsPartner(formData);
      if (result?.error) {
        alert(result.error);
      } else {
        setShowAddModal(false);
        resetForm();
        router.refresh();
      }
    });
  };

  const handleEditPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !region || !editingId) {
      alert("Company Name and Region are required.");
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('company_name', companyName);
      formData.append('region', region);
      formData.append('contact_name', contactName);
      formData.append('contact_phone', contactPhone);
      formData.append('contact_email', contactEmail);

      const result = await editLogisticsPartner(editingId, formData);
      if (result?.error) {
        alert(result.error);
      } else {
        setShowEditModal(false);
        resetForm();
        router.refresh();
      }
    });
  };

  const openEditModal = (partner: any) => {
    setEditingId(partner.id);
    setCompanyName(partner.company_name);
    setRegion(partner.region);
    setContactName(partner.contact_name || '');
    setContactPhone(partner.contact_phone || '');
    setContactEmail(partner.contact_email || '');
    setShowEditModal(true);
  };

  const handleToggleStatus = (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    startTransition(async () => {
      await updateLogisticsPartnerStatus(id, newStatus);
      router.refresh();
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove ${name}?`)) {
      startTransition(async () => {
        await deleteLogisticsPartner(id);
        router.refresh();
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm flex items-center gap-2">
            <MapPin className="h-8 w-8 text-blue-600" /> Regional Locations & Fulfillment Hubs
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage regional fulfillment hubs and partner logistics companies across all operating territories.
          </p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md shadow-blue-500/20"
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Add Regional Hub / Partner
        </Button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Regional Hubs</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{partners.filter(p => p.status === 'ACTIVE').length + 1} Hubs</h3>
              <p className="text-xs text-slate-400 mt-0.5">1 Local Warehouse + Partners</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center border border-blue-500/20">
              <Building2 className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Regional SLA</p>
              <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">24 - 48 Hours</h3>
              <p className="text-xs text-slate-400 mt-0.5">Same-day for Local Hub</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20">
              <Clock className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Geographic Coverage</p>
              <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">Nationwide</h3>
              <p className="text-xs text-slate-400 mt-0.5">Lagos, Abuja, PH & North</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center border border-purple-500/20">
              <ShieldCheck className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Local Warehouse Card */}
      <Card className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white border-none shadow-xl overflow-hidden relative">
        <div className="absolute right-0 top-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <Badge className="bg-blue-400/20 text-blue-300 border-blue-400/30 text-[10px] font-bold uppercase mb-2">
                PRIMARY HUB (LOCAL)
              </Badge>
              <CardTitle className="text-2xl font-bold">Mufasa Central Warehouse & Logistics</CardTitle>
              <CardDescription className="text-blue-200 mt-1">
                Lagos Head Office & Direct Delivery Fleet (Internal Drivers)
              </CardDescription>
            </div>
            <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 px-3 py-1 font-bold">
              OPERATIONAL
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-blue-100 pt-0">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-400" />
            <span>14 Ikeja Industrial Estate, Lagos Region</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-blue-400" />
            <span>+234 800 MUFASA WH</span>
          </div>
        </CardContent>
      </Card>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input 
          placeholder="Filter regions or partner companies..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10"
        />
      </div>

      {/* Regional Partners Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredPartners.map((partner) => {
          const isActive = partner.status === 'ACTIVE';
          return (
            <Card key={partner.id} className="bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">{partner.company_name}</CardTitle>
                    <CardDescription className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 mt-1">
                      <MapPin className="h-3.5 w-3.5" /> {partner.region}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className={isActive ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 'bg-slate-500/10 text-slate-500 border-slate-500/20'}>
                    {partner.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-100 dark:border-white/5">
                  <p><span className="font-semibold text-slate-800 dark:text-slate-200">Contact Person:</span> {partner.contact_name || 'Operations Lead'}</p>
                  <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-400" /> {partner.contact_phone || 'N/A'}</p>
                  <p className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-slate-400" /> {partner.contact_email || 'N/A'}</p>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1 text-xs"
                    onClick={() => handleToggleStatus(partner.id, partner.status)}
                    disabled={isPending}
                  >
                    {isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-slate-600 border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800"
                    onClick={() => openEditModal(partner)}
                    disabled={isPending}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-rose-600 border-rose-200 hover:bg-rose-50"
                    onClick={() => handleDelete(partner.id, partner.company_name)}
                    disabled={isPending}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add / Edit Partner Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
              <CardTitle className="text-lg font-bold">
                {showEditModal ? 'Edit Regional Logistics Partner' : 'Add Regional Logistics Partner'}
              </CardTitle>
              <button 
                onClick={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                  resetForm();
                }} 
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={showEditModal ? handleEditPartner : handleAddPartner} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Company / Logistics Name</label>
                  <Input 
                    placeholder="e.g. Kano Express Logistics"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold block mb-1">Assigned Territory / Region</label>
                  <Input 
                    placeholder="e.g. Kano & Northern West Region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1">Contact Name</label>
                    <Input 
                      placeholder="e.g. Aminu Kano"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Contact Phone</label>
                    <Input 
                      placeholder="e.g. +234 809 111 2222"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold block mb-1">Contact Email</label>
                  <Input 
                    type="email"
                    placeholder="e.g. ops@kanoexpress.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => {
                      setShowAddModal(false);
                      setShowEditModal(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending} className="bg-blue-600 hover:bg-blue-700 text-white">
                    {showEditModal ? 'Save Changes' : 'Add Regional Hub'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
