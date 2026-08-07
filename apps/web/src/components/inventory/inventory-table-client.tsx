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
import { Search, Plus, Loader2, Boxes, Building2, Warehouse } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { addInventoryMovement } from '@/app/(dashboard)/inventory/actions';
import { Badge } from "@/components/ui/badge";

export function InventoryTableClient({ 
  products = [], 
  partnerInventory = [],
  movements = [] 
}: { 
  products: any[];
  partnerInventory?: any[];
  movements: any[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formData, setFormData] = useState({
    product_id: products[0]?.id || '', 
    quantity: 1, 
    type: 'INBOUND', 
    location: 'Main Warehouse', 
    reference: ''
  });

  // Calculate stock levels per product
  const stockSummary = products.map((product) => {
    const warehouseStock = product.stock_quantity ?? 0;
    
    // Find all partner inventory allocations for this product
    const partnerHoldings = partnerInventory.filter((pi) => pi.product_id === product.id);
    const partnerTotal = partnerHoldings.reduce((sum, pi) => sum + (pi.stock_quantity ?? 0), 0);
    const totalCompanyStock = warehouseStock + partnerTotal;

    return {
      ...product,
      warehouseStock,
      partnerTotal,
      totalCompanyStock,
      partnerHoldings
    };
  });

  const filteredStock = stockSummary.filter((p) => {
    const searchString = `${p.name} ${p.sku || ''} ${p.category || ''}`.toLowerCase();
    return searchString.includes(searchQuery.toLowerCase());
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        await addInventoryMovement({
          product_id: formData.product_id,
          quantity: formData.type === 'OUTBOUND' ? -Math.abs(formData.quantity) : formData.quantity,
          type: formData.type as any,
          location: formData.location || 'Main Warehouse',
          reference: formData.reference
        });
        setIsAddOpen(false);
        setFormData({ ...formData, quantity: 1, reference: '' });
        router.refresh();
      } catch (err) {
        console.error(err);
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white drop-shadow-sm flex items-center gap-3">
            <Boxes className="h-8 w-8 text-blue-500" />
            Inventory Overview
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tracking Main Warehouse and Regional Partner Hub stock distributions.
          </p>
        </div>
        
        <Button 
          onClick={() => setIsAddOpen(true)} 
          className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 rounded-2xl transition-all"
        >
          <Plus className="mr-2 h-4 w-4" /> Log Movement / Adjustment
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative w-full max-w-sm shadow-sm rounded-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            type="search" 
            placeholder="Search products or SKU..." 
            className="pl-9 glass-card backdrop-blur-3xl border-white/60 dark:border-white/10 rounded-2xl focus-visible:ring-blue-500/50 transition-all" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="glass-panel overflow-x-auto rounded-3xl border border-white/20">
        <Table>
          <TableHeader className="bg-slate-100/50 dark:bg-slate-800/30">
            <TableRow className="border-b border-white/20 hover:bg-transparent">
              <TableHead className="w-[100px] text-slate-600 dark:text-slate-300">SKU</TableHead>
              <TableHead className="text-slate-600 dark:text-slate-300">Product</TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">
                <span className="flex items-center justify-end gap-1.5">
                  <Warehouse className="h-3.5 w-3.5 text-blue-500" /> HQ Warehouse
                </span>
              </TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">
                <span className="flex items-center justify-end gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-emerald-500" /> Partner Hubs
                </span>
              </TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">Total System Stock</TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!filteredStock || filteredStock.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                  No inventory records found.
                </TableCell>
              </TableRow>
            ) : (
              filteredStock.map((p: any) => (
                <TableRow 
                  key={p.id} 
                  className="group hover:bg-white/50 dark:hover:bg-slate-800/40 border-b border-slate-100 dark:border-white/5 transition-all"
                >
                  <TableCell className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {p.sku || "N/A"}
                  </TableCell>
                  <TableCell>
                    <div className="text-slate-800 dark:text-slate-100 font-bold text-sm">
                      {p.name}
                    </div>
                    {p.partnerHoldings && p.partnerHoldings.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {p.partnerHoldings.map((ph: any) => (
                          <span 
                            key={ph.id} 
                            className="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                          >
                            {ph.logistics_partners?.company_name || 'Hub'}: {ph.stock_quantity}
                          </span>
                        ))}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-bold text-slate-700 dark:text-slate-300 font-mono">
                    {p.warehouseStock}
                  </TableCell>
                  <TableCell className="text-right font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                    {p.partnerTotal}
                  </TableCell>
                  <TableCell className="text-right font-black text-slate-900 dark:text-white font-mono text-base">
                    {p.totalCompanyStock}
                  </TableCell>
                  <TableCell className="text-right">
                     {p.totalCompanyStock <= 5 ? (
                       <Badge variant="destructive" className="bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/30">Low Stock</Badge>
                     ) : (
                       <Badge variant="secondary" className="bg-green-500/20 text-green-700 dark:text-green-400 border-green-500/30">In Stock</Badge>
                     )}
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
            <DialogTitle className="text-2xl text-slate-900 dark:text-white">Log Movement</DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400">
              Record incoming stock or manual adjustments for Main Warehouse.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Product</label>
                <select 
                  required 
                  className="w-full bg-white/40 dark:bg-black/40 border border-white/20 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  value={formData.product_id} 
                  onChange={e => setFormData({...formData, product_id: e.target.value})} 
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id} className="text-slate-900 dark:text-white bg-slate-900">
                      {p.name} ({p.sku || 'No SKU'})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Type</label>
                <select 
                  className="w-full bg-white/40 dark:bg-black/40 border border-white/20 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  value={formData.type} 
                  onChange={e => setFormData({...formData, type: e.target.value})} 
                >
                  <option value="INBOUND" className="text-slate-900 dark:text-white bg-slate-900">Inbound</option>
                  <option value="OUTBOUND" className="text-slate-900 dark:text-white bg-slate-900">Outbound</option>
                  <option value="ADJUSTMENT" className="text-slate-900 dark:text-white bg-slate-900">Adjustment</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Quantity</label>
                <Input 
                  type="number" 
                  required 
                  min="1" 
                  className="bg-white/40 dark:bg-black/20 font-mono font-bold" 
                  value={formData.quantity} 
                  onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} 
                />
              </div>
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Location</label>
                <Input 
                  placeholder="e.g. Main Warehouse"
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.location} 
                  onChange={e => setFormData({...formData, location: e.target.value})} 
                />
              </div>
            </div>
            <div className="pt-4 flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)} disabled={isPending}>Cancel</Button>
              <Button type="submit" disabled={isPending} className="bg-blue-600 text-white hover:bg-blue-700">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save Movement
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
