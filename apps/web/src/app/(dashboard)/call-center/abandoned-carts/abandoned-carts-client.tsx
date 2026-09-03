"use client";

import { useState, useTransition } from "react";
import { formatDistanceToNow } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Phone, User, MapPin, Mail, RefreshCcw, Trash2, AlertCircle } from "lucide-react";
import { recoverAbandonedCart, deleteAbandonedCart } from "./actions";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { useCountry } from "@/components/providers/country-provider";
import { formatCurrency } from "@/lib/utils";

export function AbandonedCartsClient({ initialCarts }: { initialCarts: any[] }) {
  const [carts, setCarts] = useState(initialCarts);
  const [isPending, startTransition] = useTransition();
  const [processingId, setProcessingId] = useState<string | null>(null);
  const { country } = useCountry();

  // Modals state
  const [alertModal, setAlertModal] = useState<{ isOpen: boolean; message: string; isError: boolean }>({
    isOpen: false,
    message: "",
    isError: false,
  });
  const [confirmDelete, setConfirmDelete] = useState<{ isOpen: boolean; id: string }>({ isOpen: false, id: "" });

  const handleRecover = (id: string) => {
    setProcessingId(id);
    startTransition(async () => {
      const result = await recoverAbandonedCart(id);
      if (result.success) {
        setAlertModal({ isOpen: true, message: "Cart recovered and converted to an order.", isError: false });
        setCarts((prev) => prev.filter((cart) => cart.id !== id));
      } else {
        setAlertModal({ isOpen: true, message: result.error || "Failed to recover cart.", isError: true });
      }
      setProcessingId(null);
    });
  };

  const confirmDeleteHandler = () => {
    const id = confirmDelete.id;
    if (!id) return;
    setConfirmDelete({ isOpen: false, id: "" });
    setProcessingId(id);
    
    startTransition(async () => {
      const result = await deleteAbandonedCart(id);
      if (result.success) {
        setCarts((prev) => prev.filter((cart) => cart.id !== id));
      } else {
        setAlertModal({ isOpen: true, message: result.error || "Failed to delete cart.", isError: true });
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
                        Qty: {cart.quantity} | Total: {formatCurrency(cart.total_amount || 0, country)}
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
                        variant="default"
                        size="sm"
                        disabled={processingId === cart.id}
                        onClick={() => handleRecover(cart.id)}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white"
                      >
                        {processingId === cart.id ? "Recovering..." : "Recover"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={processingId === cart.id}
                        onClick={() => setConfirmDelete({ isOpen: true, id: cart.id })}
                        className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/10"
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

      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        title="Delete Abandoned Cart"
        message="Are you sure you want to delete this abandoned cart? This action cannot be undone."
        onConfirm={confirmDeleteHandler}
        onCancel={() => setConfirmDelete({ isOpen: false, id: "" })}
        confirmText="Delete Cart"
        isDestructive={true}
      />

      {alertModal.isOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm glass-panel border-white/20 shadow-2xl">
            <CardContent className="pt-6 pb-6 text-center flex flex-col items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${alertModal.isError ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"}`}>
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2">{alertModal.isError ? "Error" : "Success"}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
                {alertModal.message}
              </p>
              <Button onClick={() => setAlertModal({ isOpen: false, message: "", isError: false })} className="w-full">
                Okay
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </Card>
  );
}
