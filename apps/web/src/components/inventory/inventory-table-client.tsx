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
import { Search, Plus, Loader2, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { addInventoryMovement } from '@/app/(dashboard)/inventory/actions';
import { Badge } from "@/components/ui/badge";

export function InventoryTableClient({ products, movements }: { products: any[], movements: any[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formData, setFormData] = useState({
    product_id: products[0]?.id || '', quantity: 1, type: 'INBOUND', location: '', reference: ''
  });

  // Calculate stock levels per product
  const stockLevels = products.map(product => {
    const productMovements = movements.filter(m => m.product_id === product.id);
    const stock = productMovements.reduce((acc, m) => {
      if (m.type === 'INBOUND' || m.type === 'ADJUSTMENT' && m.quantity > 0) return acc + m.quantity;
      if (m.type === 'OUTBOUND' || m.type === 'TRANSFER' || (m.type === 'ADJUSTMENT' && m.quantity < 0)) return acc - Math.abs(m.quantity);
      return acc;
    }, 0);
    return { ...product, stock };
  });

  const filteredStock = stockLevels.filter((p) => {
    const searchString = `${p.name} ${p.sku}`.toLowerCase();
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
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">Inventory</h2>
        <Button onClick={() => setIsAddOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 backdrop-blur-md transition-all">
          <Plus className="mr-2 h-4 w-4" /> Log Movement
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative w-full max-w-sm shadow-sm rounded-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search inventory..." 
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
              <TableHead className="w-[100px] text-slate-600 dark:text-slate-300">SKU</TableHead>
              <TableHead className="text-slate-600 dark:text-slate-300">Product</TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">Stock Level</TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!filteredStock || filteredStock.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  No inventory records found.
                </TableCell>
              </TableRow>
            ) : (
              filteredStock.map((p: any) => (
                <TableRow 
                  key={p.id} 
                  className="group hover:bg-white/50 dark:hover:bg-slate-800/40 border-b border-slate-100 dark:border-white/5 transition-all"
                >
                  <TableCell className="font-medium text-slate-500 dark:text-slate-400">
                    {p.sku || "N/A"}
                  </TableCell>
                  <TableCell className="text-slate-700 dark:text-slate-200 font-medium">
                    {p.name}
                  </TableCell>
                  <TableCell className="text-right font-medium text-slate-700 dark:text-slate-300">
                    {p.stock}
                  </TableCell>
                  <TableCell className="text-right">
                     {p.stock <= 5 ? (
                       <Badge variant="destructive" className="bg-red-500/20 text-red-700 border-red-500/30">Low Stock</Badge>
                     ) : (
                       <Badge variant="secondary" className="bg-green-500/20 text-green-700 border-green-500/30">In Stock</Badge>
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
              Record incoming stock or manual adjustments.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Product</label>
                <select 
                  required 
                  className="w-full bg-white/40 dark:bg-black/20 border border-white/20 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  value={formData.product_id} 
                  onChange={e => setFormData({...formData, product_id: e.target.value})} 
                >
                  {products.map(p => <option key={p.id} value={p.id} className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">{p.name} ({p.sku})</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Type</label>
                <select 
                  className="w-full bg-white/40 dark:bg-black/20 border border-white/20 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" 
                  value={formData.type} 
                  onChange={e => setFormData({...formData, type: e.target.value})} 
                >
                  <option value="INBOUND" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Inbound</option>
                  <option value="OUTBOUND" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Outbound</option>
                  <option value="ADJUSTMENT" className="text-slate-900 dark:text-white bg-white dark:bg-slate-900">Adjustment</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Quantity</label>
                <Input 
                  type="number" 
                  required 
                  min="1" 
                  className="bg-white/40 dark:bg-black/20" 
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
