import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockCustomers = [
  { id: "CUST-001", name: "Liam Johnson", email: "liam@example.com", phone: "+234 801 234 5678", ltv: "₦125,500", joined: "2025-01-15" },
  { id: "CUST-002", name: "Olivia Williams", email: "olivia@example.com", phone: "+234 802 345 6789", ltv: "₦42,000", joined: "2025-03-22" },
  { id: "CUST-003", name: "Noah Brown", email: "noah@example.com", phone: "+234 803 456 7890", ltv: "₦280,000", joined: "2024-11-05" },
  { id: "CUST-004", name: "Emma Jones", email: "emma@example.com", phone: "+234 804 567 8901", ltv: "₦9,100", joined: "2026-05-10" },
  { id: "CUST-005", name: "Ava Garcia", email: "ava@example.com", phone: "+234 805 678 9012", ltv: "₦15,350", joined: "2026-06-18" },
  { id: "CUST-006", name: "Isabella Martinez", email: "isabella@example.com", phone: "+234 806 789 0123", ltv: "₦550,000", joined: "2023-08-30" },
];

export default function CustomersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Customers</h2>
        <Button className="gap-2">
          <UserPlus className="h-4 w-4" />
          Add Customer
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input type="search" placeholder="Search customers..." className="pl-8" />
        </div>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Contact Info</TableHead>
              <TableHead>Joined Date</TableHead>
              <TableHead className="text-right">Lifetime Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockCustomers.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell>
                  <div className="font-medium">{customer.name}</div>
                  <div className="text-xs text-muted-foreground">{customer.id}</div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">{customer.email}</div>
                  <div className="text-xs text-muted-foreground">{customer.phone}</div>
                </TableCell>
                <TableCell className="text-muted-foreground">{customer.joined}</TableCell>
                <TableCell className="text-right font-medium text-green-600">{customer.ltv}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
