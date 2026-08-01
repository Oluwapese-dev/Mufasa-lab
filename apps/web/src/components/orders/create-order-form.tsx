"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowLeft, Package, User, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { createOrder } from "../../app/(dashboard)/orders/actions";
import { AlertModal } from "@/components/ui/alert-modal";

type Customer = {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  state: string | null;
};

type Product = {
  id: string;
  name: string;
  sale_price: number | null;
};

export function CreateOrderForm({ customers, products }: { customers: Customer[], products: Product[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: "success" | "error";
    title: string;
    message: string;
  }>({ isOpen: false, type: "success", title: "", message: "" });

  // Form State
  const [customerId, setCustomerId] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [address, setAddress] = useState("");
  const [state, setState] = useState("");
  
  const [productName, setProductName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<"N" | "%">("N");

  const actualDiscount = discountType === "%" ? (quantity * price * discount) / 100 : discount;

  // Autocomplete UI State
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  
  const customerDropdownRef = useRef<HTMLDivElement>(null);
  const productDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (customerDropdownRef.current && !customerDropdownRef.current.contains(event.target as Node)) {
        setShowCustomerDropdown(false);
      }
      if (productDropdownRef.current && !productDropdownRef.current.contains(event.target as Node)) {
        setShowProductDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCustomers = customers.filter(c => 
    (c.phone && c.phone.toLowerCase().includes(mobileNumber.toLowerCase())) ||
    (c.first_name && c.first_name.toLowerCase().includes(mobileNumber.toLowerCase())) ||
    (c.last_name && c.last_name.toLowerCase().includes(mobileNumber.toLowerCase()))
  );

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(productName.toLowerCase())
  );

  const handleSelectCustomer = (c: Customer) => {
    setCustomerId(c.id);
    setFirstName(c.first_name || "");
    setLastName(c.last_name || "");
    setEmail(c.email || "");
    setMobileNumber(c.phone || "");
    setWhatsappNumber(c.whatsapp || "");
    setAddress(c.address || "");
    setState(c.state || "");
    setShowCustomerDropdown(false);
  };

  const handleSelectProduct = (p: Product) => {
    setProductName(p.name);
    setPrice(p.sale_price || 0);
    setShowProductDropdown(false);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.append("customer_id", customerId); // Pass customerId if it was autocompleted
    
    startTransition(async () => {
      try {
        await createOrder(formData);
        setModalState({
          isOpen: true,
          type: "success",
          title: "Order Created!",
          message: "The new order has been successfully created and saved.",
        });
      } catch (err: any) {
        setModalState({
          isOpen: true,
          type: "error",
          title: "Failed to Create Order",
          message: err.message || "An error occurred while creating the order.",
        });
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
          <p className="text-muted-foreground">Search to autofill existing data, or type to create new.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col max-w-3xl mx-auto gap-8 items-stretch">
        {/* Left Column: Customer Info */}
        <div className="space-y-6">
          <Card className="glass-panel border-white/20 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="h-5 w-5 text-blue-500" />
                Customer Info
              </CardTitle>
              <CardDescription>Search by phone or name, or enter new details.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 relative" ref={customerDropdownRef}>
                <Label htmlFor="mobile_number">Phone Number <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input 
                    id="mobile_number" 
                    name="mobile_number" 
                    required 
                    placeholder="e.g. +234 800 000 0000" 
                    className="bg-white/50 dark:bg-slate-900/50 pl-9"
                    value={mobileNumber}
                    onChange={(e) => {
                      setMobileNumber(e.target.value);
                      setShowCustomerDropdown(true);
                      setCustomerId(""); // Clear selected customer if they change the phone manually
                    }}
                    onFocus={() => setShowCustomerDropdown(true)}
                    autoComplete="off"
                  />
                </div>
                {showCustomerDropdown && mobileNumber && filteredCustomers.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md shadow-lg max-h-60 overflow-y-auto">
                    {filteredCustomers.map(c => (
                      <div 
                        key={c.id} 
                        className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer flex flex-col"
                        onClick={() => handleSelectCustomer(c)}
                      >
                        <span className="font-medium text-sm text-slate-900 dark:text-white">{c.first_name} {c.last_name}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{c.phone}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name <span className="text-red-500">*</span></Label>
                  <Input id="first_name" name="first_name" required placeholder="e.g. John" value={firstName} onChange={e => setFirstName(e.target.value)} className="bg-white/50 dark:bg-slate-900/50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name <span className="text-red-500">*</span></Label>
                  <Input id="last_name" name="last_name" required placeholder="e.g. Doe" value={lastName} onChange={e => setLastName(e.target.value)} className="bg-white/50 dark:bg-slate-900/50" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" name="email" type="email" placeholder="e.g. john@example.com" value={email} onChange={e => setEmail(e.target.value)} className="bg-white/50 dark:bg-slate-900/50" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp_number">WhatsApp Number <span className="text-red-500">*</span></Label>
                <Input id="whatsapp_number" name="whatsapp_number" required placeholder="e.g. +234 800 000 0000" value={whatsappNumber} onChange={e => setWhatsappNumber(e.target.value)} className="bg-white/50 dark:bg-slate-900/50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle Column: Shipping Address */}
        <div className="space-y-6">
          <Card className="glass-panel border-white/20 shadow-sm">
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
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="bg-white/50 dark:bg-slate-900/50 min-h-[100px] resize-none" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State / Region <span className="text-red-500">*</span></Label>
                <select 
                  id="state" 
                  name="state" 
                  required 
                  value={state} 
                  onChange={e => setState(e.target.value)} 
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white/50 dark:bg-slate-900/50 px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:ring-offset-slate-950 dark:focus-visible:ring-slate-300"
                >
                  <option value="" disabled>Select State</option>
                  {[
                    "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", 
                    "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT", "Gombe", "Imo", 
                    "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", 
                    "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
                  ].map(s => (
                    <option key={s} value={s} className="bg-white dark:bg-slate-900">{s}</option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Order Details */}
        <div className="space-y-6 flex flex-col">
          <Card className="glass-panel border-white/20 shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Package className="h-5 w-5 text-purple-500" />
                Order Details
              </CardTitle>
              <CardDescription>Search products to autofill price.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 relative" ref={productDropdownRef}>
                <Label htmlFor="product_name">Product Name <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input 
                    id="product_name" 
                    name="product_name" 
                    required 
                    placeholder="e.g. Mufasa Signature Blend" 
                    className="bg-white/50 dark:bg-slate-900/50 pl-9"
                    value={productName}
                    onChange={(e) => {
                      setProductName(e.target.value);
                      setShowProductDropdown(true);
                    }}
                    onFocus={() => setShowProductDropdown(true)}
                    autoComplete="off"
                  />
                </div>
                {showProductDropdown && productName && filteredProducts.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md shadow-lg max-h-60 overflow-y-auto">
                    {filteredProducts.map(p => (
                      <div 
                        key={p.id} 
                        className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer flex justify-between items-center"
                        onClick={() => handleSelectProduct(p)}
                      >
                        <span className="font-medium text-sm text-slate-900 dark:text-white">{p.name}</span>
                        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">₦{(p.sale_price || 0).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}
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
                  <Label htmlFor="price">Unit Price (₦)</Label>
                  <Input 
                    id="price" 
                    name="price" 
                    type="number" 
                    min="0" 
                    required 
                    readOnly
                    value={price}
                    className="bg-slate-100 dark:bg-slate-800/50 cursor-not-allowed opacity-80" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2 col-span-3">
                  <Label htmlFor="raw_discount">Discount</Label>
                  <Input 
                    id="raw_discount" 
                    name="raw_discount" 
                    type="number" 
                    min="0" 
                    value={discount}
                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                    className="bg-white/50 dark:bg-slate-900/50" 
                  />
                  <input type="hidden" name="discount" value={actualDiscount} />
                </div>
                <div className="space-y-2 col-span-1">
                  <Label htmlFor="discountType">Type</Label>
                  <select
                    id="discountType"
                    name="discountType"
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as "N" | "%")}
                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white/50 dark:bg-slate-900/50 px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 dark:border-slate-800 dark:ring-offset-slate-950"
                  >
                    <option value="N">₦ (Naira)</option>
                    <option value="%">% (Percent)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 mt-6">
                <div className="flex justify-between items-center bg-blue-500/5 dark:bg-blue-500/10 p-4 rounded-lg border border-blue-500/20">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Total Amount</span>
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">
                    ₦{Math.max(0, (quantity * price) - actualDiscount).toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" type="button" onClick={() => router.back()} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Order
            </Button>
          </div>
        </div>
      </form>

      <AlertModal
        isOpen={modalState.isOpen}
        type={modalState.type}
        title={modalState.title}
        message={modalState.message}
        buttonText={modalState.type === "success" ? "View Orders" : "Try Again"}
        onClose={() => {
          setModalState(prev => ({ ...prev, isOpen: false }));
          if (modalState.type === "success") {
            router.push("/orders");
          }
        }}
      />
    </div>
  );
}
