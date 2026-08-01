"use client";

import { useState } from "react";
import { Search, Boxes, AlertTriangle, CheckCircle2 } from "lucide-react";

type InventoryItem = {
  id: string;
  quantity: number;
  reorder_point: number;
  products: {
    sku: string;
    name: string;
    category: string;
  } | null;
};

export function InventoryClient({ items }: { items: InventoryItem[] }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredItems = items.filter((item) => {
    const searchString = `${item.products?.name} ${item.products?.sku} ${item.products?.category}`.toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Boxes className="h-8 w-8 text-blue-500" />
            Inventory
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and track stock levels for this hub.</p>
        </div>
        
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search products or SKUs..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-72 pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-200 dark:border-white/10 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-800/50">
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Product Info</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Available Stock</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                      <Boxes className="h-12 w-12 mb-3 text-slate-300 dark:text-slate-600" />
                      <p className="text-lg font-semibold text-slate-700 dark:text-slate-300">No inventory found</p>
                      <p className="text-sm">Try adjusting your search criteria or check back later.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isLowStock = item.quantity <= item.reorder_point;
                  const isOutOfStock = item.quantity === 0;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors group">
                      <td className="p-4">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {item.products?.name || "Unknown Product"}
                        </div>
                        <div className="font-mono text-xs text-slate-500 mt-0.5">
                          SKU: {item.products?.sku}
                        </div>
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-300">
                        {item.products?.category || "Uncategorized"}
                      </td>
                      <td className="p-4 text-right">
                        <div className={`text-lg font-black ${isOutOfStock ? 'text-rose-500' : isLowStock ? 'text-amber-500' : 'text-slate-900 dark:text-white'}`}>
                          {item.quantity}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Reorder at {item.reorder_point}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        {isOutOfStock ? (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-wider border border-rose-500/20 shadow-sm">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Out of Stock
                          </div>
                        ) : isLowStock ? (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider border border-amber-500/20 shadow-sm">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Low Stock
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider border border-emerald-500/20 shadow-sm">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            In Stock
                          </div>
                        )}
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
  );
}
