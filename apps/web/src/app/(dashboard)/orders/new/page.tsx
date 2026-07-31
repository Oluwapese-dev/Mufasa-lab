"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowLeft, Package, User, MapPin } from "lucide-react";
import Link from "next/link";
import { createOrder } from "../actions";

export default function NewOrderPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState(0);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    
    startTransition(async () => {
      try {
        await createOrder(formData);
        router.push("/orders");
      } catch (err: any) {
        setError(err.message || "An error occurred while creating the order.");
      }
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/orders">
          <Button variant="ghost" size="icon" className="hover:bg-slate-200 dark:hover:bg-slate-800">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">Create New Order</h2>
          <p className="text-muted-foreground">Manually enter a new customer order into the system.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid xl:grid-cols-3 md:grid-cols-2 gap-6 items-start">
        {/* Left Column: Customer Info */}
        <div className="space-y-6 md:col-span-1">
          <Card className="glass-panel border-white/20 shadow-sm h-full">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="h-5 w-5 text-blue-500" />
                Customer Info
              </CardTitle>
              <CardDescription>Enter the customer's contact details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name <span className="text-red-500">*</span></Label>
                  <Input id="first_name" name="first_name" required placeholder="e.g. John" className="bg-white/50 dark:bg-slate-900/50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name <span className="text-red-500">*</span></Label>
                  <Input id="last_name" name="last_name" required placeholder="e.g. Doe" className="bg-white/50 dark:bg-slate-900/50" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" name="email" type="email" placeholder="e.g. john@example.com" className="bg-white/50 dark:bg-slate-900/50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mobile_number">Mobile Number <span className="text-red-500">*</span></Label>
                <Input id="mobile_number" name="mobile_number" required placeholder="e.g. +234 800 000 0000" className="bg-white/50 dark:bg-slate-900/50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp_number">WhatsApp Number</Label>
                <Input id="whatsapp_number" name="whatsapp_number" placeholder="Optional if same as mobile" className="bg-white/50 dark:bg-slate-900/50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle Column: Shipping Address */}
        <div className="space-y-6 md:col-span-1">
          <Card className="glass-panel border-white/20 shadow-sm h-full">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-emerald-500" />
                Shipping Info
              </CardTitle>
              <CardDescription>Where should this order be delivered?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Full Address <span className="text-red-500">*</span></Label>
                <Textarea 
                  id="address" 
                  name="address" 
                  required 
                  placeholder="e.g. 123 Main Street, Apt 4B" 
                  className="bg-white/50 dark:bg-slate-900/50 min-h-[100px] resize-none" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State / Region <span className="text-red-500">*</span></Label>
                <Input id="state" name="state" required placeholder="e.g. Lagos" className="bg-white/50 dark:bg-slate-900/50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Order Details */}
        <div className="space-y-6 md:col-span-1 xl:col-span-1 md:col-span-2 flex flex-col h-full">
          <Card className="glass-panel border-white/20 shadow-sm flex-grow">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Package className="h-5 w-5 text-purple-500" />
                Order Details
              </CardTitle>
              <CardDescription>What is the customer purchasing?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="product_name">Product Name <span className="text-red-500">*</span></Label>
                <Input id="product_name" name="product_name" required placeholder="e.g. Mufasa Signature Blend" className="bg-white/50 dark:bg-slate-900/50" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity <span className="text-red-500">*</span></Label>
                  <Input 
                    id="quantity" 
                    name="quantity" 
                    type="number" 
                    min="1" 
                    required 
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                    className="bg-white/50 dark:bg-slate-900/50" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Unit Price (₦) <span className="text-red-500">*</span></Label>
                  <Input 
                    id="price" 
                    name="price" 
                    type="number" 
                    min="0" 
                    required 
                    value={price}
                    onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                    className="bg-white/50 dark:bg-slate-900/50" 
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 mt-6">
                <div className="flex justify-between items-center bg-blue-500/5 dark:bg-blue-500/10 p-4 rounded-lg border border-blue-500/20">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Total Amount</span>
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">
                    ₦{(quantity * price).toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {error && (
            <div className="p-3 mt-4 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" type="button" onClick={() => router.back()} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="bg-blue-600 hover:bg-blue-700 text-white">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Order
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
