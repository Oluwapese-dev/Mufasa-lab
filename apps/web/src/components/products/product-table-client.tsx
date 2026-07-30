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
import { addProduct, updateProduct, deleteProduct } from '@/app/(dashboard)/products/actions';

export function ProductTableClient({ initialProducts }: { initialProducts: any[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', sku: '', category: '', sale_price: 0, cost_price: 0, description: '', image_url: ''
  });
  const [errorMsg, setErrorMsg] = useState('');

  const filteredProducts = initialProducts.filter((p) => {
    const searchString = `${p.name} ${p.sku} ${p.category}`.toLowerCase();
    return searchString.includes(searchQuery.toLowerCase());
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    startTransition(async () => {
      try {
        const res = await addProduct(formData);
        if (res?.error) {
          setErrorMsg(res.error);
          return;
        }
        setIsAddOpen(false);
        setFormData({ name: '', sku: '', category: '', sale_price: 0, cost_price: 0, description: '', image_url: '' });
        router.refresh();
      } catch (err: any) {
        setErrorMsg(err.message || 'An unexpected error occurred');
        console.error(err);
      }
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      startTransition(async () => {
        await deleteProduct(id);
        router.refresh();
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">Products</h2>
        <Button onClick={() => setIsAddOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 backdrop-blur-md transition-all">
          <Plus className="mr-2 h-4 w-4" /> Add Product
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative w-full max-w-sm shadow-sm rounded-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search by name, SKU, or category..." 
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
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead className="w-[100px] text-slate-600 dark:text-slate-300">SKU</TableHead>
              <TableHead className="text-slate-600 dark:text-slate-300">Name</TableHead>
              <TableHead className="text-slate-600 dark:text-slate-300">Category</TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">Sale Price</TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">Cost Price</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!filteredProducts || filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No products found. Add a new product to get started.
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((p: any) => (
                <TableRow 
                  key={p.id} 
                  className="group hover:bg-white/50 dark:hover:bg-slate-800/40 border-b border-slate-100 dark:border-white/5 transition-all"
                >
                  <TableCell>
                    {p.image_url ? (
                      <div className="h-10 w-10 rounded-md overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <div className="h-10 w-10 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 text-xs">
                        No img
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium text-slate-500 dark:text-slate-400">
                    {p.sku || "N/A"}
                  </TableCell>
                  <TableCell className="text-slate-700 dark:text-slate-200 font-medium">
                    {p.name}
                  </TableCell>
                  <TableCell className="text-slate-600 dark:text-slate-300">
                    {p.category || "Uncategorized"}
                  </TableCell>
                  <TableCell className="text-right font-medium text-slate-700 dark:text-slate-300">
                    ₦{p.sale_price?.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    ₦{p.cost_price?.toLocaleString() || '0'}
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
            <DialogTitle className="text-2xl text-slate-900 dark:text-white">Add Product</DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400">
              Create a new product in the catalog.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 pt-4">
            {errorMsg && (
              <div className="p-3 text-sm bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-md border border-red-200 dark:border-red-800">
                {errorMsg}
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Product Name</label>
                <Input 
                  required 
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                />
              </div>
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Image URL</label>
                <Input 
                  placeholder="https://example.com/image.png"
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.image_url} 
                  onChange={e => setFormData({...formData, image_url: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">SKU</label>
                <Input 
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.sku} 
                  onChange={e => setFormData({...formData, sku: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Category</label>
                <Input 
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.category} 
                  onChange={e => setFormData({...formData, category: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Sale Price (₦)</label>
                <Input 
                  type="number" 
                  required 
                  min="0" 
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.sale_price || ''} 
                  onChange={e => setFormData({...formData, sale_price: Number(e.target.value)})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Cost Price (₦)</label>
                <Input 
                  type="number" 
                  min="0" 
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.cost_price || ''} 
                  onChange={e => setFormData({...formData, cost_price: Number(e.target.value)})} 
                />
              </div>
            </div>
            <div className="pt-4 flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)} disabled={isPending}>Cancel</Button>
              <Button type="submit" disabled={isPending} className="bg-blue-600 text-white hover:bg-blue-700">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save Product
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
