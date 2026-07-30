import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Warehouse, AlertTriangle, ArrowDownRight, ArrowUpRight, Plus, RefreshCw } from "lucide-react";

export default function InventoryPage() {
  const stockItems = [
    { sku: "MUF-GLS-001", name: "Mufasa Luxury Glass Watch", bin: "A1-12", stock: 145, minStock: 30, status: "IN_STOCK" },
    { sku: "MUF-LDR-002", name: "Executive Leather Wallet", bin: "B2-04", stock: 18, minStock: 25, status: "LOW_STOCK" },
    { sku: "MUF-AUD-003", name: "Pro Wireless Earbuds", bin: "C3-18", stock: 340, minStock: 50, status: "IN_STOCK" },
    { sku: "MUF-SLK-004", name: "Premium Silk Tie Set", bin: "A3-01", stock: 0, minStock: 15, status: "OUT_OF_STOCK" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Local Warehouse Inventory</h2>
          <p className="text-sm text-slate-500">Track stock levels, bin locations, inbound/outbound movements, and stock adjustments.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="glass-panel flex items-center gap-2">
            <RefreshCw className="h-4 w-4" /> Cycle Count
          </Button>
          <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg flex items-center gap-2">
            <Plus className="h-4 w-4" /> Adjust Stock
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="glass-panel">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total On-Hand Inventory</CardTitle>
            <Warehouse className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">503 Units</div>
            <p className="text-xs text-muted-foreground mt-1">Across 4 SKU categories</p>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Low Stock Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-500">2 SKUs</div>
            <p className="text-xs text-muted-foreground mt-1">Below minimum threshold</p>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Movements Today</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+42 / -38 Units</div>
            <p className="text-xs text-muted-foreground mt-1">Inbound vs Outbound</p>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-panel">
        <CardHeader>
          <CardTitle>Warehouse Stock Register</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/50 dark:border-slate-800 text-xs font-semibold uppercase text-slate-500">
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Item Description</th>
                  <th className="py-3 px-4">Bin Location</th>
                  <th className="py-3 px-4">On Hand</th>
                  <th className="py-3 px-4">Min. Threshold</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/30 dark:divide-slate-800/30 text-sm">
                {stockItems.map((item) => (
                  <tr key={item.sku} className="hover:bg-white/30 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-700 dark:text-slate-300">{item.sku}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{item.name}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{item.bin}</td>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">{item.stock}</td>
                    <td className="py-3 px-4 text-slate-500">{item.minStock}</td>
                    <td className="py-3 px-4">
                      {item.status === "IN_STOCK" && <Badge className="bg-green-500/10 text-green-500">In Stock</Badge>}
                      {item.status === "LOW_STOCK" && <Badge className="bg-amber-500/10 text-amber-500">Low Stock</Badge>}
                      {item.status === "OUT_OF_STOCK" && <Badge className="bg-red-500/10 text-red-500">Out of Stock</Badge>}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button variant="ghost" size="sm">Edit</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
