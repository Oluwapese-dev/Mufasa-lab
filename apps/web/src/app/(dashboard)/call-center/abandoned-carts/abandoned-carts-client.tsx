"use client";

import { useState, useTransition } from "react";
import { formatDistanceToNow } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Phone, User, MapPin, Mail, RefreshCcw, Trash2 } from "lucide-react";
import { recoverAbandonedCart, deleteAbandonedCart } from "./actions";
import { toast } from "sonner";

export function AbandonedCartsClient({ initialCarts }: { initialCarts: any[] }) {
  const [carts, setCarts] = useState(initialCarts);
  const [isPending, startTransition] = useTransition();
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleRecover = (id: string) => {
    setProcessingId(id);
    startTransition(async () => {
      const result = await recoverAbandonedCart(id);
      if (result.success) {
        toast.success("Cart recovered and converted to an order.");
        setCarts((prev) => prev.filter((cart) => cart.id !== id));
      } else {
        toast.error(result.error || "Failed to recover cart.");
      }
      setProcessingId(null);
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Are you sure you want to delete this abandoned cart?")) return;
    
    setProcessingId(id);
    startTransition(async () => {
      const result = await deleteAbandonedCart(id);
      if (result.success) {
        toast.success("Cart deleted.");
        setCarts((prev) => prev.filter((cart) => cart.id !== id));
      } else {
        toast.error(result.error || "Failed to delete cart.");
      }
      setProcessingId(null);
    });
  };

  if (carts.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center h-64 text-center">
          <RefreshCcw className="h-10 w-10 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No abandoned carts</h3>
          <p className="text-muted-foreground">All is good. You don't have any abandoned carts right now.</p>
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
                <TableHead>Contact</TableHead>
                <TableHead>Product details</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {carts.map((cart) => (
                <TableRow key={cart.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {cart.first_name || cart.last_name ? `${cart.first_name || ""} ${cart.last_name || ""}` : "Unknown"}
                      </span>
                      {cart.email && (
                        <span className="text-sm flex items-center text-muted-foreground mt-1">
                          <Mail className="h-3 w-3 mr-1" />
                          {cart.email}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {cart.phone && (
                        <div className="text-sm flex items-center text-muted-foreground">
                          <Phone className="h-3 w-3 mr-1" />
                          {cart.phone}
                        </div>
                      )}
                      {(cart.address || cart.state) && (
                        <div className="text-sm flex items-center text-muted-foreground mt-1">
                          <MapPin className="h-3 w-3 mr-1" />
                          {cart.address}{cart.address && cart.state ? ', ' : ''}{cart.state}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{cart.products?.name || "Unknown Product"}</span>
                      <span className="text-sm text-muted-foreground mt-1">
                        Qty: {cart.quantity} | Total: ₦{cart.total_amount?.toLocaleString() || "0"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm">{formatDistanceToNow(new Date(cart.last_active_at), { addSuffix: true })}</span>
                      <span className="text-xs text-muted-foreground mt-1">
                        {new Date(cart.last_active_at).toLocaleDateString()}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        size="sm" 
                        variant="default"
                        disabled={isPending && processingId === cart.id}
                        onClick={() => handleRecover(cart.id)}
                      >
                        {isPending && processingId === cart.id ? (
                          <RefreshCcw className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <RefreshCcw className="h-4 w-4 mr-2" />
                        )}
                        Recover
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        disabled={isPending && processingId === cart.id}
                        onClick={() => handleDelete(cart.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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
