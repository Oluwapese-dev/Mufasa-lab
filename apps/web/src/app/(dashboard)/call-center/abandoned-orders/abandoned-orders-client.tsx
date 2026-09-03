"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Phone, User, MapPin, Mail, RefreshCcw, Eye } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCountry } from "@/components/providers/country-provider";
import { formatCurrency } from "@/lib/utils";

export function AbandonedOrdersClient({ initialOrders, thresholdHours }: { initialOrders: any[], thresholdHours: number }) {
  const [orders, setOrders] = useState(initialOrders);
  const router = useRouter();
  const { country } = useCountry();

  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center h-64 text-center">
          <RefreshCcw className="h-10 w-10 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No abandoned orders</h3>
          <p className="text-muted-foreground">There are no 'NEW' orders older than {thresholdHours} hours.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Contact / Location</TableHead>
                <TableHead>Order Info</TableHead>
                <TableHead>Time Elapsed</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {order.customers?.first_name || order.customers?.last_name ? `${order.customers?.first_name || ""} ${order.customers?.last_name || ""}` : "Unknown"}
                      </span>
                      {order.customers?.email && (
                        <span className="text-sm flex items-center text-muted-foreground mt-1">
                          <Mail className="h-3 w-3 mr-1" />
                          {order.customers.email}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {order.customers?.phone && (
                        <div className="text-sm flex items-center text-muted-foreground">
                          <Phone className="h-3 w-3 mr-1" />
                          {order.customers.phone}
                        </div>
                      )}
                      {order.shipping_address && (
                        <div className="text-sm flex items-center text-muted-foreground mt-1 max-w-[200px] truncate" title={order.shipping_address}>
                          <MapPin className="h-3 w-3 mr-1 shrink-0" />
                          <span className="truncate">{order.shipping_address}</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {order.order_items && order.order_items.length > 0 ? order.order_items[0].product_name : "Unknown Product"}
                      </span>
                      <span className="text-sm text-muted-foreground mt-1">
                        Total: {formatCurrency(order.total_amount || 0, country)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-rose-500">
                        {formatDistanceToNow(new Date(order.created_at))} ago
                      </span>
                      <span className="text-xs text-muted-foreground mt-1">
                        {new Date(order.created_at).toLocaleString()}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      size="sm" 
                      variant="default"
                      onClick={() => router.push(`/orders/${order.id}`)}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Order
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
