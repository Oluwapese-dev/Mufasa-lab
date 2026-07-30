import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockOrders = [
  { id: "ORD-7352", customer: "Liam Johnson", date: "2026-07-30", total: "₦12,500", status: "CONFIRMED" },
  { id: "ORD-7351", customer: "Olivia Williams", date: "2026-07-29", total: "₦4,200", status: "DELIVERED" },
  { id: "ORD-7350", customer: "Noah Brown", date: "2026-07-29", total: "₦28,000", status: "IN_TRANSIT" },
  { id: "ORD-7349", customer: "Emma Jones", date: "2026-07-28", total: "₦9,100", status: "CANCELLED" },
  { id: "ORD-7348", customer: "Ava Garcia", date: "2026-07-28", total: "₦15,350", status: "NEW" },
  { id: "ORD-7347", customer: "Isabella Martinez", date: "2026-07-27", total: "₦55,000", status: "DELIVERED" },
];

function getStatusBadge(status: string) {
  switch (status) {
    case "NEW": return <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100">New</Badge>;
    case "CONFIRMED": return <Badge variant="secondary" className="bg-amber-100 text-amber-800 hover:bg-amber-100">Confirmed</Badge>;
    case "IN_TRANSIT": return <Badge variant="secondary" className="bg-purple-100 text-purple-800 hover:bg-purple-100">In Transit</Badge>;
    case "DELIVERED": return <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100">Delivered</Badge>;
    case "CANCELLED": return <Badge variant="destructive">Cancelled</Badge>;
    default: return <Badge variant="outline">{status}</Badge>;
  }
}

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Orders</h2>
        <Button>Export CSV</Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input type="search" placeholder="Search orders..." className="pl-8" />
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Total Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.id}</TableCell>
                <TableCell>{order.customer}</TableCell>
                <TableCell>{getStatusBadge(order.status)}</TableCell>
                <TableCell className="text-muted-foreground">{order.date}</TableCell>
                <TableCell className="text-right font-medium">{order.total}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
