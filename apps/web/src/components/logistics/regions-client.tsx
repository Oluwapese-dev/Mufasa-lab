'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MapPin, Building2, Phone, Mail, Plus, Trash2, CheckCircle2, Clock, Search, ShieldCheck, Edit2, Map, AlertTriangle } from 'lucide-react';
import { addLogisticsPartner, updateLogisticsPartnerStatus, deleteLogisticsPartner, editLogisticsPartner, addLocation, deleteLocation, createHubAccount } from '@/app/(dashboard)/logistics/actions';
import { useRouter } from 'next/navigation';
import { ConfirmModal } from "@/components/ui/confirm-modal";

import { Package, RefreshCw } from 'lucide-react';

export function RegionsClient({ 
  partners, 
  locations = [], 
  inventoryMovements = [], 
  products = [] 
}: { 
  partners: any[], 
  locations?: any[],
  inventoryMovements?: any[],
  products?: any[]
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState('');
  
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

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showLocationsModal, setShowLocationsModal] = useState(false);
  const [showInventoryModal, setShowInventoryModal] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');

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

  // Form State
  const [companyName, setCompanyName] = useState('');
  const [region, setRegion] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [coveredLocations, setCoveredLocations] = useState<string[]>([]);

  // Locations Form State
  const [newLocationName, setNewLocationName] = useState('');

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
    setCoveredLocations([]);
    setEditingId(null);
  };

  const toggleLocation = (locName: string) => {
    setCoveredLocations(prev => 
      prev.includes(locName) 
        ? prev.filter(l => l !== locName)
        : [...prev, locName]
    );
  };

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !region) {
      setAlertState({ isOpen: true, title: "Error", message: "Company Name and Region are required.", type: 'error' });
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('company_name', companyName);
      formData.append('region', region);
      formData.append('contact_name', contactName);
      formData.append('contact_phone', contactPhone);
      formData.append('contact_email', contactEmail);
      formData.append('covered_locations', JSON.stringify(coveredLocations));

      const result = await addLogisticsPartner(formData);
      if (result?.error) {
        setAlertState({ isOpen: true, title: "Error", message: result.error, type: 'error' });
      } else {
        setShowAddModal(false);
        resetForm();
        setAlertState({ isOpen: true, title: "Success", message: "Partner added successfully.", type: 'success' });
        router.refresh();
      }
    });
  };

  const handleEditPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !region || !editingId) {
      setAlertState({ isOpen: true, title: "Error", message: "Company Name and Region are required.", type: 'error' });
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('company_name', companyName);
      formData.append('region', region);
      formData.append('contact_name', contactName);
      formData.append('contact_phone', contactPhone);
      formData.append('contact_email', contactEmail);
      formData.append('covered_locations', JSON.stringify(coveredLocations));

      const result = await editLogisticsPartner(editingId, formData);
      if (result?.error) {
        setAlertState({ isOpen: true, title: "Error", message: result.error, type: 'error' });
      } else {
        setShowEditModal(false);
        resetForm();
        setAlertState({ isOpen: true, title: "Success", message: "Partner updated successfully.", type: 'success' });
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
    setCoveredLocations(partner.covered_locations || []);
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
    setConfirmModalState({
      isOpen: true,
      title: "Remove Logistics Partner",
      message: `Are you sure you want to remove ${name}? This action cannot be undone.`,
      onConfirm: () => {
        startTransition(async () => {
          await deleteLogisticsPartner(id);
          router.refresh();
        });
      }
    });
  };

  // Locations Handlers
  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocationName.trim()) return;
    
    startTransition(async () => {
      const result = await addLocation(newLocationName.trim());
      if (result?.error) {
        setAlertState({ isOpen: true, title: "Error", message: result.error, type: 'error' });
      } else {
        setNewLocationName('');
        router.refresh();
      }
    });
  };

  const handleDeleteLocation = (name: string) => {
    setConfirmModalState({
      isOpen: true,
      title: "Delete Location",
      message: `Are you sure you want to delete ${name}? Logistics partners relying on this location will lose it in their coverage.`,
      onConfirm: () => {
        startTransition(async () => {
          await deleteLocation(name);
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

      {/* ALERT MODAL */}
      {alertState.isOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className={`w-full max-w-sm bg-white dark:bg-slate-900 shadow-2xl animate-in zoom-in-95 border ${alertState.type === 'error' ? 'border-rose-500/20' : 'border-emerald-500/20'}`}>
            <div className="p-5 text-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${alertState.type === 'error' ? 'bg-rose-500/10' : 'bg-emerald-500/10'}`}>
                {alertState.type === 'error' ? (
                  <AlertTriangle className="w-6 h-6 text-rose-500" />
                ) : (
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                )}
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{alertState.title}</h3>
              <p className="text-sm text-slate-500 mb-6">{alertState.message}</p>
              
              <Button 
                onClick={() => setAlertState({ isOpen: false, title: '', message: '', type: 'success' })} 
                className={`w-full text-white ${alertState.type === 'error' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
              >
                Dismiss
              </Button>
            </div>
          </Card>
        </div>
      )}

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
        <div className="flex gap-2">
          <Button 
            variant="outline"
            className="border-blue-200 text-blue-700 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-blue-900/50"
            onClick={() => setShowLocationsModal(true)}
          >
            <Map className="mr-2 h-4 w-4" /> Manage Locations
          </Button>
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
          const partnerLocations = partner.covered_locations || [];
          
          const partnerLocationStr = `${partner.company_name} (${partner.region})`;
          const partnerMovements = inventoryMovements.filter(m => m.location === partnerLocationStr);
          
          const hubInventory: Record<string, number> = {};
          partnerMovements.forEach(m => {
            if (m.type === 'TRANSFER') {
               hubInventory[m.product_id] = (hubInventory[m.product_id] || 0) + m.quantity;
            } else if (m.type === 'PARTNER_RETURN') {
               hubInventory[m.product_id] = (hubInventory[m.product_id] || 0) - m.quantity;
            }
          });
          const totalStockItems = Object.values(hubInventory).reduce((a, b) => a + b, 0);

          return (
            <Card key={partner.id} className="bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">{partner.company_name}</CardTitle>
                    <CardDescription className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1 mt-1">
                      <Building2 className="h-3.5 w-3.5" /> {partner.region}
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

                {partnerLocations.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 dark:border-white/5 mt-2">
                    <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Coverage Areas:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {partnerLocations.map((loc: string, idx: number) => (
                        <Badge key={idx} variant="secondary" className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {loc}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 dark:border-white/5 mt-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                      <Package className="w-3 h-3" /> Hub Inventory:
                    </p>
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20 text-[10px]">
                      {totalStockItems.toLocaleString()} Units
                    </Badge>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full mt-2 h-7 text-[10px] uppercase font-bold tracking-wider text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    onClick={() => setShowInventoryModal(partner.id)}
                  >
                    View Full Inventory
                  </Button>
                </div>

                <div className="flex items-center gap-2 pt-4">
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
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="text-blue-600 border-blue-200 hover:bg-blue-50"
                    onClick={() => {
                      setAuthEmail(partner.contact_email || '');
                      setAuthPassword('');
                      setShowAuthModal(partner.id);
                    }}
                    disabled={isPending}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Login
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Manage Locations Modal */}
      {showLocationsModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md glass-panel border-white/20 shadow-2xl flex flex-col max-h-[90vh]">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5 shrink-0">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Map className="w-5 h-5 text-blue-600" /> Delivery Locations
              </CardTitle>
              <button 
                onClick={() => setShowLocationsModal(false)} 
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </CardHeader>
            <CardContent className="pt-4 overflow-y-auto flex-1">
              <p className="text-sm text-slate-500 mb-4">
                Manage the master list of delivery zones. These locations can be assigned to logistics partners.
              </p>
              
              <form onSubmit={handleAddLocation} className="flex gap-2 mb-6">
                <Input 
                  placeholder="e.g. Lagos, Rivers..."
                  value={newLocationName}
                  onChange={(e) => setNewLocationName(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" disabled={isPending || !newLocationName.trim()}>
                  Add
                </Button>
              </form>

              <div className="space-y-2">
                {locations.length === 0 ? (
                  <p className="text-sm text-center text-slate-400 italic py-4">No locations added yet.</p>
                ) : (
                  locations.map((loc) => (
                    <div key={loc.id} className="flex items-center justify-between p-2 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                      <span className="text-sm font-medium">{loc.name}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteLocation(loc.name)}
                        disabled={isPending}
                        className="text-rose-500 hover:text-rose-700 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Add / Edit Partner Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-lg glass-panel border-white/20 shadow-2xl max-h-[95vh] flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5 shrink-0">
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

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <label className="text-xs font-semibold block mb-2">Coverage Areas</label>
                  <p className="text-[10px] text-slate-400 mb-3">Select the specific states/locations this partner delivers to.</p>
                  
                  {locations.length === 0 ? (
                    <div className="text-xs text-orange-600 bg-orange-50 p-2 rounded border border-orange-100">
                      No locations found. Please add locations via the "Manage Locations" button first.
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-800">
                      {locations.map((loc) => {
                        const isSelected = coveredLocations.includes(loc.name);
                        return (
                          <button
                            key={loc.id}
                            type="button"
                            onClick={() => toggleLocation(loc.name)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${
                              isSelected 
                                ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                                : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {loc.name} {isSelected && <CheckCircle2 className="inline w-3 h-3 ml-1" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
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

      {/* Hub Inventory Modal */}
      {showInventoryModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl glass-panel border-white/20 shadow-2xl flex flex-col max-h-[90vh]">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5 shrink-0">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-600" /> Hub Inventory Balance
              </CardTitle>
              <button 
                onClick={() => setShowInventoryModal(null)} 
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </CardHeader>
            <CardContent className="pt-4 overflow-y-auto flex-1">
              {(() => {
                const partner = partners.find(p => p.id === showInventoryModal);
                if (!partner) return null;
                
                const partnerLocationStr = `${partner.company_name} (${partner.region})`;
                const partnerMovements = inventoryMovements.filter(m => m.location === partnerLocationStr);
                
                const hubInventory: Record<string, number> = {};
                partnerMovements.forEach(m => {
                  if (m.type === 'TRANSFER') {
                     hubInventory[m.product_id] = (hubInventory[m.product_id] || 0) + m.quantity;
                  } else if (m.type === 'PARTNER_RETURN') {
                     hubInventory[m.product_id] = (hubInventory[m.product_id] || 0) - m.quantity;
                  }
                });
                
                const stockEntries = Object.entries(hubInventory).filter(([_, qty]) => qty > 0);

                return (
                  <div className="space-y-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-800">
                      <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">
                        Showing physical inventory currently assigned to <strong className="font-bold">{partner.company_name}</strong>.
                      </p>
                    </div>

                    {stockEntries.length === 0 ? (
                      <p className="text-center text-slate-500 py-8 italic">No inventory has been transferred to this hub yet.</p>
                    ) : (
                      <div className="rounded-lg border border-slate-200 dark:border-white/10 overflow-hidden">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase text-[10px] font-bold">
                            <tr>
                              <th className="p-3">Product Name</th>
                              <th className="p-3 text-right">Available Qty</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {stockEntries.map(([productId, quantity]) => {
                              const product = products.find(p => p.id === productId);
                              return (
                                <tr key={productId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                                  <td className="p-3 font-semibold text-slate-900 dark:text-white">
                                    {product?.name || 'Unknown Product'}
                                  </td>
                                  <td className="p-3 text-right font-bold text-blue-600 dark:text-blue-400">
                                    {quantity.toLocaleString()}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-sm glass-panel border-white/20 shadow-2xl flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" /> Create Hub Login
              </CardTitle>
              <button 
                onClick={() => setShowAuthModal(null)} 
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </CardHeader>
            <CardContent className="pt-4">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  startTransition(async () => {
                    const formData = new FormData();
                    formData.append('partnerId', showAuthModal);
                    formData.append('email', authEmail);
                    formData.append('password', authPassword);
                    
                    const result = await createHubAccount(formData);
                    if (result?.error) {
                      setAlertState({ isOpen: true, title: "Error", message: result.error, type: 'error' });
                    } else {
                      setShowAuthModal(null);
                      setAlertState({ isOpen: true, title: "Success", message: "Hub manager account created successfully.", type: 'success' });
                      router.refresh();
                    }
                  });
                }} 
                className="space-y-4"
              >
                <p className="text-sm text-slate-500 mb-4">
                  Create secure login credentials for this partner hub. They can use these credentials to access the Hub Dashboard.
                </p>
                <div>
                  <label className="text-xs font-semibold block mb-1">Email Address</label>
                  <Input 
                    type="email"
                    placeholder="manager@hub.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Temporary Password</label>
                  <Input 
                    type="password"
                    placeholder="Enter a secure password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowAuthModal(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending} className="bg-blue-600 hover:bg-blue-700 text-white">
                    Create Login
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
