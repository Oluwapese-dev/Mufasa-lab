import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Plus, Tag, Layers } from "lucide-react";

export default function ProductsPage() {
  const products = [
    { id: "1", name: "Mufasa Luxury Glass Watch", category: "Accessories", sellingPrice: "$299.00", costPrice: "$120.00", sku: "MUF-GLS-001", status: "Active" },
    { id: "2", name: "Executive Leather Wallet", category: "Leather Goods", sellingPrice: "$89.00", costPrice: "$35.00", sku: "MUF-LDR-002", status: "Active" },
    { id: "3", name: "Pro Wireless Earbuds", category: "Electronics", sellingPrice: "$149.00", costPrice: "$60.00", sku: "MUF-AUD-003", status: "Active" },
    { id: "4", name: "Premium Silk Tie Set", category: "Apparel", sellingPrice: "$49.00", costPrice: "$15.00", sku: "MUF-SLK-004", status: "Draft" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Product Catalog</h2>
          <p className="text-sm text-slate-500">Manage SKUs, product variants, pricing tiers, and inventory linking.</p>
        </div>
        <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add New Product
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {products.map((product) => (
          <Card key={product.id} className="glass-panel hover:scale-[1.02] transition-all duration-200">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-xs">{product.category}</Badge>
                <Badge variant={product.status === "Active" ? "default" : "secondary"} className={product.status === "Active" ? "bg-green-500/10 text-green-500" : ""}>
                  {product.status}
                </Badge>
              </div>
              <CardTitle className="text-lg font-bold mt-2 text-slate-900 dark:text-white">{product.name}</CardTitle>
              <p className="text-xs font-mono text-slate-400">{product.sku}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <div>
                  <p className="text-xs text-slate-400">Selling Price</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{product.sellingPrice}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Cost Price</p>
                  <p className="text-sm font-medium text-slate-500">{product.costPrice}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Button variant="outline" size="sm" className="w-full glass-panel">Variants</Button>
                <Button variant="outline" size="sm" className="w-full glass-panel">Edit</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
