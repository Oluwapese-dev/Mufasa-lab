import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { calculateRFMSegment } from "@/lib/utils/rfm";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Mail, Phone, MapPin, Calendar, ShoppingBag, DollarSign } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: 'Customer Profile | Mufasa CRM'
};

export default async function CustomerDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: customer, error } = await supabase
    .from('customers')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !customer) {
    notFound();
  }

  const rfm = calculateRFMSegment(customer.last_order_date, customer.total_orders, customer.ltv);

  return (
    <div className="max-w-5xl mx-auto h-full p-4 md:p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{customer.first_name} {customer.last_name}</h1>
          <p className="text-muted-foreground text-sm">Customer ID: {customer.id}</p>
        </div>
        <Link href="/customers">
          <Button variant="outline">Back to Customers</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* RFM Analytics Card */}
        <Card className="glass-panel md:col-span-3 border-l-4" style={{ borderLeftColor: rfm.color }}>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <span className="text-2xl">{rfm.icon}</span> 
              RFM Segmentation: <span style={{ color: rfm.color }}>{rfm.segment}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white/40 dark:bg-black/20 p-4 rounded-xl flex items-center gap-3">
                <Calendar className="w-5 h-5 text-slate-500" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Recency</p>
                  <p className="font-medium text-slate-700 dark:text-slate-200">
                    {customer.last_order_date ? new Date(customer.last_order_date).toLocaleDateString() : 'Never'}
                  </p>
                </div>
              </div>
              <div className="bg-white/40 dark:bg-black/20 p-4 rounded-xl flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-slate-500" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Frequency</p>
                  <p className="font-medium text-slate-700 dark:text-slate-200">
                    {customer.total_orders || 0} Orders
                  </p>
                </div>
              </div>
              <div className="bg-white/40 dark:bg-black/20 p-4 rounded-xl flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-slate-500" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Monetary</p>
                  <p className="font-medium text-slate-700 dark:text-slate-200">
                    ${(customer.ltv || 0).toLocaleString()} LTV
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Info */}
        <Card className="glass-panel md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {customer.email && (
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-slate-400" />
                <span className="text-slate-700 dark:text-slate-200">{customer.email}</span>
              </div>
            )}
            {(customer.phone || customer.whatsapp) && (
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-slate-400" />
                <span className="text-slate-700 dark:text-slate-200">{customer.phone || customer.whatsapp}</span>
              </div>
            )}
            {(customer.address || customer.state) && (
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                <div className="text-slate-700 dark:text-slate-200 flex flex-col">
                  <span>{customer.address}</span>
                  <span className="text-sm text-slate-500">{customer.state}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
