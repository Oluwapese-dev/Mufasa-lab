'use client';

import { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Warehouse, 
  Package, 
  ArrowUpRight, 
  ArrowDownLeft, 
  RefreshCw, 
  Plus, 
  Truck, 
  AlertTriangle,
  Search,
  Building2
} from 'lucide-react';
import { recordInventoryMovement } from '@/app/(dashboard)/warehouse/actions';
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

export function WarehouseClient({ 
  initialProducts, 
  initialMovements, 
  logisticsPartners 
}: { 
  initialProducts: any[]; 
  initialMovements: any[]; 
  logisticsPartners: any[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<'inventory' | 'movements' | 'transfer'>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLogModal, setShowLogModal] = useState(false);

  const [alertState, setAlertState] = useState<{ isOpen: boolean; title: string; description: string; type: 'success' | 'error' }>({
    isOpen: false, title: '', description: '', type: 'success'
  });

  // Form State
  const [selectedProductId, setSelectedProductId] = useState('');
  const [movementType, setMovementType] = useState<'INBOUND' | 'OUTBOUND' | 'ADJUST_UP' | 'ADJUST_DOWN' | 'TRANSFER' | 'PARTNER_RETURN'>('INBOUND');
  const [regionalTransferType, setRegionalTransferType] = useState<'TRANSFER' | 'PARTNER_RETURN'>('TRANSFER');
  const [quantity, setQuantity] = useState('10');
  const [location, setLocation] = useState('Main Warehouse (Local)');
  const [reference, setReference] = useState('Inbound Supplier Shipment');

  const filteredProducts = initialProducts.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSubmitMovement = (e: React.FormEvent, overrideType?: string) => {
    e.preventDefault();
    if (!selectedProductId) {
      setAlertState({ isOpen: true, title: 'Error', description: 'Please select a product first.', type: 'error' });
      return;
    }

    const typeToUse = overrideType || movementType;

    startTransition(async () => {
      const formData = new FormData();
      formData.append('product_id', selectedProductId);
      formData.append('quantity', quantity);
      formData.append('movement_type', typeToUse);
      formData.append('location', location);
      formData.append('reference', reference);

      const result = await recordInventoryMovement(formData);
      if (result.error) {
        setAlertState({ isOpen: true, title: 'Action Failed', description: result.error, type: 'error' });
      } else {
        setAlertState({ isOpen: true, title: 'Success', description: `Successfully recorded ${typeToUse} movement of ${quantity} units!`, type: 'success' });
        setShowLogModal(false);
        setQuantity('1');
        router.refresh();
      }
    });
  };

  const totalStockCount = initialProducts.reduce((acc, p) => acc + (p.stock_quantity || 0), 0);
  const lowStockCount = initialProducts.filter(p => (p.stock_quantity || 0) < 15).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm flex items-center gap-2">
            <Warehouse className="h-8 w-8 text-blue-600" /> Warehouse & Bulk Inventory Control
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage local warehouse stock levels, inbound shipments, and regional bulk transfers.
          </p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md shadow-blue-500/20"
          onClick={() => {
            if (initialProducts.length > 0) setSelectedProductId(initialProducts[0].id);
            setShowLogModal(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Log Stock Action
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Units in Stock</p>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{totalStockCount.toLocaleString()}</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center border border-blue-500/20">
              <Package className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Low Stock Alerts</p>
              <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">{lowStockCount} Items</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center border border-amber-500/20">
              <AlertTriangle className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Regional Hubs</p>
              <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{logisticsPartners.length} Active Partners</h3>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-500/20">
              <Building2 className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-white/10 space-x-6">
        <button
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'inventory' 
              ? 'border-blue-600 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
          onClick={() => setActiveTab('inventory')}
        >
          📦 Local Warehouse Catalog ({initialProducts.length})
        </button>
        <button
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'movements' 
              ? 'border-blue-600 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
          onClick={() => setActiveTab('movements')}
        >
          🔄 Stock Audit Trail ({initialMovements.length})
        </button>
        <button
          className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'transfer' 
              ? 'border-blue-600 text-blue-600 dark:text-blue-400' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
          onClick={() => setActiveTab('transfer')}
        >
          🚚 Regional Partner Bulk Transfer
        </button>
      </div>

      {/* Tab 1: Inventory Catalog */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search products by name or SKU..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10"
            />
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-white/10 text-slate-500 uppercase text-[11px] font-bold">
                  <tr>
                    <th className="p-4">Product Name</th>
                    <th className="p-4">SKU</th>
                    <th className="p-4">Unit Price</th>
                    <th className="p-4">Stock Quantity</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">No products found.</td>
                    </tr>
                  ) : (
                    filteredProducts.map((product) => {
                      const isLow = (product.stock_quantity || 0) < 15;
                      return (
                        <tr key={product.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="p-4 font-semibold text-slate-900 dark:text-white">{product.name}</td>
                          <td className="p-4 font-mono text-xs text-slate-500">{product.sku || 'N/A'}</td>
                          <td className="p-4 font-medium text-slate-700 dark:text-slate-300">₦{(product.base_price || 0).toLocaleString()}</td>
                          <td className="p-4 font-bold text-slate-900 dark:text-white">{(product.stock_quantity || 0).toLocaleString()} units</td>
                          <td className="p-4">
                            {isLow ? (
                              <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[10px] font-bold">
                                LOW STOCK
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px] font-bold">
                                IN STOCK
                              </Badge>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                setSelectedProductId(product.id);
                                setMovementType('INBOUND');
                                setReference('Restock Supplier Shipment');
                                setShowLogModal(true);
                              }}
                            >
                              <Plus className="mr-1 h-3.5 w-3.5" /> Restock
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Stock Audit Trail */}
      {activeTab === 'movements' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-white/10 text-slate-500 uppercase text-[11px] font-bold">
                <tr>
                  <th className="p-4">Type</th>
                  <th className="p-4">Product</th>
                  <th className="p-4">Quantity</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Reference</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {initialMovements.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">No inventory movements recorded yet.</td>
                  </tr>
                ) : (
                  initialMovements.map((m) => {
                    const isPositive = m.type === 'INBOUND' || m.type === 'ADJUSTMENT';
                    return (
                      <tr key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="p-4">
                          <Badge variant="outline" className={`text-[10px] font-bold ${
                            m.type === 'INBOUND' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' :
                            m.type === 'OUTBOUND' ? 'bg-rose-500/10 text-rose-600 border-rose-500/20' :
                            m.type === 'TRANSFER' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20' :
                            'bg-purple-500/10 text-purple-600 border-purple-500/20'
                          }`}>
                            {m.type}
                          </Badge>
                        </td>
                        <td className="p-4 font-semibold text-slate-900 dark:text-white">{m.products?.name || 'Product'}</td>
                        <td className={`p-4 font-bold ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {isPositive ? '+' : '-'}{m.quantity} units
                        </td>
                        <td className="p-4 text-slate-600 dark:text-slate-400">{m.location}</td>
                        <td className="p-4 text-slate-500 text-xs">{m.reference || '-'}</td>
                        <td className="p-4 text-slate-500 text-xs">{new Date(m.created_at).toLocaleDateString()}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Regional Bulk Transfer */}
      {activeTab === 'transfer' && (
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-sm max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Truck className="h-5 w-5 text-blue-600" /> Dispatch Bulk Inventory to Regional Logistics Partner
            </CardTitle>
            <CardDescription>
              Transfer products from your main warehouse to a regional partner hub (e.g. Abuja Hub, Port Harcourt Hub).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => {
              handleSubmitMovement(e, regionalTransferType);
            }} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Transfer Type</label>
                <select 
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-lg p-2.5 text-sm text-slate-900 dark:text-white"
                  value={regionalTransferType}
                  onChange={(e: any) => setRegionalTransferType(e.target.value)}
                >
                  <option value="TRANSFER" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Transfer TO Regional Hub (Outbound)</option>
                  <option value="PARTNER_RETURN" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Receive FROM Regional Hub (Inbound)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Select Product</label>
                <select 
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-lg p-2.5 text-sm text-slate-900 dark:text-white"
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                >
                  <option value="" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Select a product...</option>
                  {initialProducts.map(p => (
                    <option key={p.id} value={p.id} className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">
                      {p.name} ({p.stock_quantity} available)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Select Regional Logistics Partner Hub</label>
                <select 
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-lg p-2.5 text-sm text-slate-900 dark:text-white"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                >
                  <option value="" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Select regional destination...</option>
                  {logisticsPartners.map(lp => (
                    <option key={lp.id} value={`${lp.company_name} (${lp.region})`} className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">
                      {lp.company_name} — {lp.region} Region
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Transfer Quantity (Units)</label>
                  <Input 
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-white/10"
                    placeholder="e.g. 50"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Shipment Manifest / Ref #</label>
                  <Input 
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-white/10"
                    placeholder="e.g. WAYBILL-ABJ-891"
                  />
                </div>
              </div>

              <Button type="submit" disabled={isPending} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold">
                {isPending ? 'Processing Transfer...' : regionalTransferType === 'TRANSFER' ? '🚀 Dispatch Bulk Shipment' : '📦 Receive Returned Shipment'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Log Stock Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
              <CardTitle className="text-lg font-bold">Log Inventory Movement</CardTitle>
              <button onClick={() => setShowLogModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleSubmitMovement} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Product</label>
                  <select 
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-lg p-2.5 text-sm text-slate-900 dark:text-white"
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                  >
                    {initialProducts.map(p => (
                      <option key={p.id} value={p.id} className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">{p.name} (Current Stock: {p.stock_quantity})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold block mb-1">Movement Type</label>
                    <select 
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-lg p-2.5 text-sm text-slate-900 dark:text-white"
                      value={movementType}
                      onChange={(e: any) => setMovementType(e.target.value)}
                    >
                      <option value="INBOUND" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Inbound (Restock)</option>
                      <option value="OUTBOUND" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Outbound (Dispatch)</option>
                      <option value="ADJUST_UP" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Adjustment (Increase)</option>
                      <option value="ADJUST_DOWN" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Adjustment (Decrease)</option>
                      <option value="TRANSFER" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Regional Transfer</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold block mb-1">Quantity</label>
                    <Input 
                      type="number" 
                      value={quantity} 
                      onChange={(e) => setQuantity(e.target.value)} 
                      className="bg-slate-50 dark:bg-slate-950"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold block mb-1">Location / Hub</label>
                  <Input 
                    value={location} 
                    onChange={(e) => setLocation(e.target.value)} 
                    className="bg-slate-50 dark:bg-slate-950"
                    placeholder="e.g. Main Warehouse or Abuja Partner"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold block mb-1">Reference / Notes</label>
                  <Input 
                    value={reference} 
                    onChange={(e) => setReference(e.target.value)} 
                    className="bg-slate-50 dark:bg-slate-950"
                    placeholder="e.g. Invoice #901 or Audit Adjust"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setShowLogModal(false)}>Cancel</Button>
                  <Button type="submit" disabled={isPending} className="bg-blue-600 hover:bg-blue-700 text-white">Save Movement</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Alert Modal */}
      <Dialog open={alertState.isOpen} onOpenChange={(isOpen) => setAlertState(prev => ({ ...prev, isOpen }))}>
        <DialogContent className="glass-panel border-white/20 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className={`text-xl font-bold ${alertState.type === 'error' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {alertState.title}
            </DialogTitle>
            <DialogDescription className="text-slate-600 dark:text-slate-300 pt-2 text-base">
              {alertState.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-end">
            <Button onClick={() => setAlertState(prev => ({ ...prev, isOpen: false }))}>
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
