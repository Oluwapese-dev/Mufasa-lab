"use client";

import { useState, useTransition } from "react";
import { Search, Boxes, AlertTriangle, CheckCircle2, ArrowRightLeft, Loader2, CheckCircle, Plus, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { requestStockTransfer } from "@/app/hub/inventory/actions";
import { useRouter } from "next/navigation";

type InventoryItem = {
  id: string;
  stock_quantity: number;
  product_id?: string;
  logistics_partner_id?: string;
  products?: {
    id?: string;
    sku?: string;
    name?: string;
    category?: string;
    sale_price?: number;
  } | null;
  logistics_partners?: {
    id?: string;
    company_name?: string;
    region?: string;
  } | null;
};

export function InventoryClient({ 
  items, 
  allProducts = [],
  isManagement = false
}: { 
  items: InventoryItem[];
  allProducts?: any[];
  isManagement?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedHub, setSelectedHub] = useState<string>("ALL");
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isNewRequestOpen, setIsNewRequestOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string>(allProducts[0]?.id || "");
  const [quantity, setQuantity] = useState("50");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Extract unique hubs
  const hubNames = Array.from(
    new Set(
      items
        .map((i) => i.logistics_partners?.company_name)
        .filter((name): name is string => Boolean(name))
    )
  );

  const filteredItems = items.filter((item) => {
    const productName = item.products?.name || "";
    const sku = item.products?.sku || "";
    const category = item.products?.category || "";
    const partner = item.logistics_partners?.company_name || "";
    
    const matchesSearch = `${productName} ${sku} ${category} ${partner}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesHub = selectedHub === "ALL" || partner === selectedHub;

    return matchesSearch && matchesHub;
  });

  const handleTransferRequest = () => {
    const pId = selectedItem?.products?.id || selectedItem?.product_id || selectedProductId;
    if (!pId || !quantity) return;

    startTransition(async () => {
      const formData = new FormData();
      formData.append('productId', pId);
      formData.append('quantity', quantity);
      formData.append('notes', notes);

      const result = await requestStockTransfer(formData);
      if (result.success) {
        setFeedback({ 
          type: 'success', 
          text: `Stock request for ${quantity} units submitted to Main Warehouse!` 
        });
        setSelectedItem(null);
        setIsNewRequestOpen(false);
        setNotes("");
        router.refresh();
      } else {
        setFeedback({ type: 'error', text: result.error || "Failed to submit transfer request." });
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Transfer Request Modal */}
      {(selectedItem || isNewRequestOpen) && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md glass-card border border-blue-500/30 shadow-2xl animate-in zoom-in-95">
            <CardHeader className="border-b border-slate-100 dark:border-white/5">
              <CardTitle className="text-lg text-blue-600 dark:text-blue-400 flex items-center gap-2">
                <ArrowRightLeft className="h-5 w-5" /> Request Stock Transfer from HQ
              </CardTitle>
              <CardDescription>
                {selectedItem 
                  ? `Request replenishment for ${selectedItem.products?.name} (SKU: ${selectedItem.products?.sku || 'N/A'}).`
                  : 'Select a product to request stock replenishment from the central warehouse.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {selectedItem ? (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                  <Boxes className="h-5 w-5 text-blue-400 shrink-0" />
                  <div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white">
                      {selectedItem.products?.name}
                    </div>
                    <div className="text-xs text-slate-400">
                      Current Hub Stock: <span className="font-bold text-emerald-400">{selectedItem.stock_quantity} units</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Select Product
                  </label>
                  <select
                    className="w-full bg-white/40 dark:bg-black/40 border border-white/20 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white"
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                  >
                    {allProducts.map((p) => (
                      <option key={p.id} value={p.id} className="text-slate-900 dark:text-white bg-slate-900">
                        {p.name} ({p.sku || 'No SKU'}) - Warehouse: {p.stock_quantity ?? 0}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Requested Quantity (Units)
                </label>
                <Input 
                  type="number"
                  placeholder="e.g. 50"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="font-mono font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Urgency / Transfer Notes (Optional)
                </label>
                <Textarea 
                  placeholder="e.g. High order volume anticipated, urgent dispatch needed."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => { setSelectedItem(null); setIsNewRequestOpen(false); }}>
                  Cancel
                </Button>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleTransferRequest}
                  disabled={isPending}
                >
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : "Submit Transfer Request"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Boxes className="h-8 w-8 text-blue-500" />
            Partner & Hub Inventory
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Real-time stock quantities across regional delivery partner hubs.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {hubNames.length > 1 && (
            <div className="flex items-center gap-1.5 bg-white/40 dark:bg-black/20 p-1.5 rounded-2xl border border-white/20">
              <Building2 className="h-4 w-4 text-slate-400 ml-1.5" />
              <select
                value={selectedHub}
                onChange={(e) => setSelectedHub(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-800 dark:text-slate-200 border-none outline-none pr-2 cursor-pointer"
              >
                <option value="ALL" className="bg-slate-900 text-white">All Hubs</option>
                {hubNames.map((hub) => (
                  <option key={hub} value={hub} className="bg-slate-900 text-white">
                    {hub} Hub
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search products or SKU..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-2xl border border-white/20 glass-card backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-slate-900 dark:text-white"
            />
          </div>

          <Button 
            onClick={() => setIsNewRequestOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-2xl shadow-lg shadow-emerald-500/20"
          >
            <Plus className="h-4 w-4 mr-1" /> Request Stock
          </Button>
        </div>
      </div>

      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between ${
          feedback.type === 'error' ? 'bg-rose-500/10 border border-rose-500/20 text-rose-600' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600'
        }`}>
          <span className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" />
            {feedback.text}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setFeedback(null)} className="h-6 text-xs">Dismiss</Button>
        </div>
      )}

      {/* Table */}
      <div className="glass-card backdrop-blur-md rounded-3xl border border-white/20 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/20 bg-slate-50/50 dark:bg-slate-800/50">
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Product Info</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Partner Hub</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Stock Level</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                      <Boxes className="h-12 w-12 mb-3 text-slate-300 dark:text-slate-600" />
                      <p className="text-lg font-semibold text-slate-700 dark:text-slate-300">No partner inventory found</p>
                      <p className="text-sm">Use the Request Stock button above or allocate stock from the Main Warehouse.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const qty = item.stock_quantity ?? 0;
                  const isOutOfStock = qty === 0;
                  const isLowStock = qty > 0 && qty < 15;
                  const isHealthy = qty >= 15;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors group">
                      <td className="p-4">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {item.products?.name || "Unknown Product"}
                        </div>
                        <div className="font-mono text-xs text-slate-500 mt-0.5">
                          SKU: {item.products?.sku || 'N/A'} {item.products?.category ? `• ${item.products.category}` : ''}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold border border-blue-500/20">
                          <Building2 className="h-3 w-3" />
                          {item.logistics_partners?.company_name || "General Hub"}
                          {item.logistics_partners?.region ? ` (${item.logistics_partners.region})` : ''}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className={`text-lg font-black ${isOutOfStock ? 'text-rose-500' : isLowStock ? 'text-amber-500' : 'text-emerald-500 dark:text-emerald-400'}`}>
                          {qty}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          units available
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
                      <td className="p-4 text-right">
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedItem(item)}
                          className="bg-blue-500/10 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 border-blue-500/20 text-xs font-semibold"
                        >
                          <ArrowRightLeft className="h-3.5 w-3.5 mr-1" /> Restock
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
  );
}
