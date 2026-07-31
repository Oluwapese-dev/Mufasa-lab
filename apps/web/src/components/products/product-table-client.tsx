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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { addProduct, updateProduct, deleteProduct, uploadProductImage, addCategory, deleteCategory, addType, deleteType } from '@/app/(dashboard)/products/actions';

export function ProductTableClient({ initialProducts, initialCategories = [], initialTypes = [] }: { initialProducts: any[], initialCategories?: any[], initialTypes?: any[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '', sku: '', category: '', type: '', content_quantity: 0, sale_price: 0, cost_price: 0, description: '', image_url: ''
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categories, setCategories] = useState<any[]>(initialCategories);

  const [isTypeOpen, setIsTypeOpen] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [types, setTypes] = useState<any[]>(initialTypes);

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filteredProducts = initialProducts.filter((p) => {
    const searchString = `${p.name} ${p.sku} ${p.category} ${p.type}`.toLowerCase();
    return searchString.includes(searchQuery.toLowerCase());
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    startTransition(async () => {
      try {
        let imageUrl = formData.image_url;
        if (selectedFile) {
          const uploadData = new FormData();
          uploadData.append('file', selectedFile);
          const uploadRes = await uploadProductImage(uploadData);
          if (uploadRes.error) {
            setErrorMsg(uploadRes.error);
            return;
          }
          imageUrl = uploadRes.imageUrl || '';
        }

        if (editingProductId) {
          const res = await updateProduct(editingProductId, { ...formData, image_url: imageUrl });
          if (res?.error) {
            setErrorMsg(res.error);
            return;
          }
          setSuccessMsg('Product updated successfully!');
        } else {
          const res = await addProduct({ ...formData, image_url: imageUrl });
          if (res?.error) {
            setErrorMsg(res.error);
            return;
          }
          setSuccessMsg('Product added successfully!');
        }
        
        setIsAddOpen(false);
        setEditingProductId(null);
        setFormData({ name: '', sku: '', category: '', type: '', content_quantity: 0, sale_price: 0, cost_price: 0, description: '', image_url: '' });
        setSelectedFile(null);
        router.refresh();
      } catch (err: any) {
        setErrorMsg(err.message || 'An unexpected error occurred');
        console.error(err);
      }
    });
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    startTransition(async () => {
      const res = await addCategory(newCategoryName);
      if (res?.error) {
         setErrorMsg(res.error);
         return;
      }
      setCategories([...categories, { id: 'temp', name: newCategoryName }]);
      setFormData({ ...formData, category: newCategoryName });
      setNewCategoryName('');
      router.refresh();
    });
  };

  const handleDeleteCategory = (name: string) => {
    startTransition(async () => {
      const res = await deleteCategory(name);
      if (res?.error) {
         setErrorMsg(res.error);
         return;
      }
      setCategories(categories.filter(c => c.name !== name));
      if (formData.category === name) {
        setFormData({ ...formData, category: '' });
      }
      router.refresh();
    });
  };

  const handleAddType = () => {
    if (!newTypeName.trim()) return;
    startTransition(async () => {
      const res = await addType(newTypeName);
      if (res?.error) {
         setErrorMsg(res.error);
         return;
      }
      setTypes([...types, { id: 'temp', name: newTypeName }]);
      setFormData({ ...formData, type: newTypeName });
      setNewTypeName('');
      router.refresh();
    });
  };

  const handleDeleteType = (name: string) => {
    startTransition(async () => {
      const res = await deleteType(name);
      if (res?.error) {
         setErrorMsg(res.error);
         return;
      }
      setTypes(types.filter(c => c.name !== name));
      if (formData.type === name) {
        setFormData({ ...formData, type: '' });
      }
      router.refresh();
    });
  };

  const handleEditClick = (p: any) => {
    setEditingProductId(p.id);
    setFormData({
      name: p.name || '',
      sku: p.sku || '',
      category: p.category || '',
      type: p.type || '',
      content_quantity: p.content_quantity || 0,
      sale_price: p.sale_price || 0,
      cost_price: p.cost_price || 0,
      description: p.description || '',
      image_url: p.image_url || ''
    });
    setSelectedFile(null);
    setIsAddOpen(true);
  };

  const handleDelete = () => {
    if (!deleteId) return;
    startTransition(async () => {
      await deleteProduct(deleteId);
      setDeleteId(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">Products</h2>
        <Button onClick={() => { setEditingProductId(null); setFormData({ name: '', sku: '', category: '', type: '', content_quantity: 0, sale_price: 0, cost_price: 0, description: '', image_url: '' }); setSelectedFile(null); setIsAddOpen(true); }} className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 backdrop-blur-md transition-all">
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
              <TableHead className="text-slate-600 dark:text-slate-300">Type</TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">Sale Price</TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">Cost Price</TableHead>
              <TableHead className="text-right text-slate-600 dark:text-slate-300">Content Qty</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!filteredProducts || filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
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
                  <TableCell className="text-slate-600 dark:text-slate-300">
                    {p.type || "N/A"}
                  </TableCell>
                  <TableCell className="text-right font-medium text-slate-700 dark:text-slate-300">
                    ₦{Number(p.sale_price || 0).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    ₦{Number(p.cost_price || 0).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-medium text-slate-700 dark:text-slate-300">
                    {p.content_quantity || 0}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                     <Button 
                        variant="ghost" 
                        size="sm" 
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                        onClick={() => handleEditClick(p)}
                        disabled={isPending}
                     >
                       Edit
                     </Button>
                     <Button 
                        variant="ghost" 
                        size="sm" 
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30"
                        onClick={() => setDeleteId(p.id)}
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

      <Dialog open={isAddOpen} onOpenChange={(open) => {
        setIsAddOpen(open);
        if (!open) {
          setEditingProductId(null);
          setFormData({ name: '', sku: '', category: '', type: '', content_quantity: 0, sale_price: 0, cost_price: 0, description: '', image_url: '' });
          setSelectedFile(null);
        }
      }}>
        <DialogContent className="glass-panel border-white/20 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl text-slate-900 dark:text-white">{editingProductId ? 'Edit Product' : 'Add Product'}</DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400">
              {editingProductId ? 'Update the details for this product.' : 'Create a new product in the catalog.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 pt-4">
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
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Product Image</label>
                <Input 
                  type="file"
                  accept="image/*"
                  className="bg-white/40 dark:bg-black/20 file:text-slate-700 dark:file:text-slate-300 file:bg-slate-100 dark:file:bg-slate-800 file:border-0 file:mr-4 file:py-2 file:px-4 file:rounded-md cursor-pointer dark:text-white" 
                  onChange={e => setSelectedFile(e.target.files?.[0] || null)} 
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
                <div className="flex justify-between items-center mb-1">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Category</label>
                  <Button type="button" variant="link" className="h-auto p-0 text-xs text-blue-600" onClick={() => setIsCategoryOpen(true)}>
                    Manage Categories
                  </Button>
                </div>
                <select className="flex h-10 w-full rounded-md border border-white/60 dark:border-white/10 bg-white/40 dark:bg-black/20 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 text-slate-900 dark:text-white"
                  value={formData.category} 
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  required
                >
                  <option value="" disabled className="text-black dark:text-white bg-white dark:bg-slate-900">Select a category</option>
                  {categories.map(c => (
                    <option key={c.name} value={c.name} className="text-black dark:text-white bg-white dark:bg-slate-900">{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Type</label>
                  <Button type="button" variant="link" className="h-auto p-0 text-xs text-blue-600" onClick={() => setIsTypeOpen(true)}>
                    Manage Types
                  </Button>
                </div>
                <select className="flex h-10 w-full rounded-md border border-white/60 dark:border-white/10 bg-white/40 dark:bg-black/20 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 text-slate-900 dark:text-white"
                  value={formData.type || ''} 
                  onChange={e => setFormData({...formData, type: e.target.value})}
                >
                  <option value="" disabled className="text-black dark:text-white bg-white dark:bg-slate-900">Select a type (optional)</option>
                  {types.map(c => (
                    <option key={c.name} value={c.name} className="text-black dark:text-white bg-white dark:bg-slate-900">{c.name}</option>
                  ))}
                </select>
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
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Content Quantity</label>
                <Input 
                  type="number" 
                  min="0" 
                  className="bg-white/40 dark:bg-black/20" 
                  value={formData.content_quantity === undefined ? '' : formData.content_quantity} 
                  onChange={e => setFormData({...formData, content_quantity: Number(e.target.value)})} 
                />
              </div>
            </div>
            <div className="pt-4 flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)} disabled={isPending}>Cancel</Button>
              <Button type="submit" disabled={isPending} className="bg-blue-600 text-white hover:bg-blue-700">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {editingProductId ? 'Update Product' : 'Save Product'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isCategoryOpen} onOpenChange={setIsCategoryOpen}>
        <DialogContent className="glass-panel border-white/20 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl text-slate-900 dark:text-white">Manage Categories</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Add New Category</label>
              <div className="flex gap-2">
                <Input 
                  className="bg-white/40 dark:bg-black/20 flex-1" 
                  value={newCategoryName} 
                  onChange={e => setNewCategoryName(e.target.value)} 
                  placeholder="e.g. Electronics"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                />
                <Button onClick={handleAddCategory} disabled={isPending || !newCategoryName.trim()} className="bg-blue-600 text-white hover:bg-blue-700">
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Add'}
                </Button>
              </div>
            </div>

            <div className="mt-6">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">Existing Categories</label>
              <div className="border border-white/60 dark:border-white/10 rounded-md bg-white/20 dark:bg-black/10 divide-y divide-white/20 dark:divide-white/5 max-h-48 overflow-y-auto">
                {categories.length === 0 ? (
                  <div className="p-3 text-sm text-muted-foreground text-center">No categories found</div>
                ) : (
                  categories.map(c => (
                    <div key={c.name} className="flex items-center justify-between p-2 pl-3">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{c.name}</span>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="text-red-500 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/30 h-8 px-2"
                        onClick={() => handleDeleteCategory(c.name)}
                        disabled={isPending}
                      >
                        Delete
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <DialogFooter className="mt-4">
              <Button variant="ghost" onClick={() => setIsCategoryOpen(false)} disabled={isPending}>Close</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isTypeOpen} onOpenChange={setIsTypeOpen}>
        <DialogContent className="glass-panel border-white/20 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl text-slate-900 dark:text-white">Manage Types</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Add New Type</label>
              <div className="flex gap-2">
                <Input 
                  className="bg-white/40 dark:bg-black/20 flex-1" 
                  value={newTypeName} 
                  onChange={e => setNewTypeName(e.target.value)} 
                  placeholder="e.g. Physical, Digital"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddType();
                    }
                  }}
                />
                <Button onClick={handleAddType} disabled={isPending || !newTypeName.trim()} className="bg-blue-600 text-white hover:bg-blue-700">
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Add'}
                </Button>
              </div>
            </div>

            <div className="mt-6">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">Existing Types</label>
              <div className="border border-white/60 dark:border-white/10 rounded-md bg-white/20 dark:bg-black/10 divide-y divide-white/20 dark:divide-white/5 max-h-48 overflow-y-auto">
                {types.length === 0 ? (
                  <div className="p-3 text-sm text-muted-foreground text-center">No types found</div>
                ) : (
                  types.map(c => (
                    <div key={c.name} className="flex items-center justify-between p-2 pl-3">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{c.name}</span>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="text-red-500 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/30 h-8 px-2"
                        onClick={() => handleDeleteType(c.name)}
                        disabled={isPending}
                      >
                        Delete
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <DialogFooter className="mt-4">
              <Button variant="ghost" onClick={() => setIsTypeOpen(false)} disabled={isPending}>Close</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent className="glass-panel border-white/20 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-xl text-slate-900 dark:text-white">Confirm Deletion</DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400">
              Are you sure you want to delete this product? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4">
            <Button variant="ghost" onClick={() => setDeleteId(null)} disabled={isPending}>Cancel</Button>
            <Button onClick={handleDelete} disabled={isPending} className="bg-red-600 text-white hover:bg-red-700">
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={!!successMsg} onOpenChange={(open) => !open && setSuccessMsg('')}>
        <DialogContent className="glass-panel border-white/20 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-xl text-emerald-600 dark:text-emerald-400">Success</DialogTitle>
            <DialogDescription className="text-slate-700 dark:text-slate-300">
              {successMsg}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4">
            <Button onClick={() => setSuccessMsg('')} className="bg-emerald-600 text-white hover:bg-emerald-700">
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!errorMsg} onOpenChange={(open) => !open && setErrorMsg('')}>
        <DialogContent className="glass-panel border-white/20 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-xl text-red-600 dark:text-red-400">Error</DialogTitle>
            <DialogDescription className="text-slate-700 dark:text-slate-300">
              {errorMsg}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4">
            <Button onClick={() => setErrorMsg('')} className="bg-red-600 text-white hover:bg-red-700">
              Dismiss
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
