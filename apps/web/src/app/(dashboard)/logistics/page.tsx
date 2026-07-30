import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Truck, MapPin, Package, Building2, Plus, ArrowUpRight } from "lucide-react";

export default function LogisticsPage() {
  const partners = [
    { name: "SpeedyLogistics West Africa", region: "Lagos / West", status: "ACTIVE", activeShipments: 142, stockAllocated: 1200 },
    { name: "Express Courier Nigeria", region: "Abuja / North", status: "ACTIVE", activeShipments: 89, stockAllocated: 850 },
    { name: "Delta Swift Freight", region: "Port Harcourt / South", status: "ACTIVE", activeShipments: 54, stockAllocated: 600 },
    { name: "Kano Metro Logistics", region: "Kano / Far North", status: "INACTIVE", activeShipments: 0, stockAllocated: 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Multi-Region Logistics Partners</h2>
          <p className="text-sm text-slate-500">Manage regional hubs, stock transfers, and partner manifest tracking.</p>
        </div>
        <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Partner Hub
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="glass-panel">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Hubs</CardTitle>
            <Building2 className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground mt-1">Across 4 key geographical zones</p>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">In-Transit Parcels</CardTitle>
            <Truck className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">285</div>
            <p className="text-xs text-muted-foreground mt-1">+18% from last week</p>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Partner Stock</CardTitle>
            <Package className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,650 units</div>
            <p className="text-xs text-muted-foreground mt-1">Allocated in remote hubs</p>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Fulfillment Rate</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">96.4%</div>
            <p className="text-xs text-muted-foreground mt-1">Average 24h SLA</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>Logistics Hub Directory</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {partners.map((partner, index) => (
                  <div key={index} className="flex items-center justify-between p-4 rounded-xl bg-white/40 dark:bg-slate-900/40 border border-white/20 dark:border-slate-800 flex-wrap gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">{partner.name}</span>
                        <Badge variant={partner.status === "ACTIVE" ? "default" : "secondary"} className={partner.status === "ACTIVE" ? "bg-green-500/10 text-green-500" : ""}>
                          {partner.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {partner.region}
                      </p>
                    </div>

                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <p className="text-xs text-slate-400">Active Deliveries</p>
                        <p className="font-medium text-slate-800 dark:text-slate-200">{partner.activeShipments}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Allocated Inventory</p>
                        <p className="font-medium text-slate-800 dark:text-slate-200">{partner.stockAllocated} items</p>
                      </div>
                      <Button variant="outline" size="sm" className="glass-panel">Manage</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>Recent Bulk Transfer Manifests</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { manifest: "MNF-2026-089", destination: "Abuja Hub", items: "150 units", status: "In Transit" },
                { manifest: "MNF-2026-088", destination: "Lagos Hub", items: "300 units", status: "Delivered" },
                { manifest: "MNF-2026-087", destination: "PH Hub", items: "80 units", status: "Processing" },
              ].map((item, i) => (
                <div key={i} className="p-3 rounded-lg bg-white/30 dark:bg-slate-900/30 border border-white/10 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-slate-800 dark:text-slate-200">{item.manifest}</span>
                    <Badge variant="outline" className="text-xs">{item.status}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{item.destination}</span>
                    <span>{item.items}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
