import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmbedFormClient } from "./embed-form-client";

export const metadata = {
  title: "Order Now | Mufasa Lab",
  description: "Place your order directly via our secure form.",
};

export default function EmbedFormPage() {
  return (
    <div className="min-h-screen bg-transparent p-2 sm:p-4 flex items-center justify-center font-sans">
      <Card className="w-full max-w-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-slate-200 dark:border-white/10 shadow-2xl">
        <CardHeader className="pb-4 border-b border-slate-100 dark:border-white/5 mb-4">
          <CardTitle className="text-xl text-center text-slate-800 dark:text-white">Place Your Order</CardTitle>
          <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-1">
            Fill in your delivery details below.
          </p>
        </CardHeader>
        <CardContent>
          <EmbedFormClient />
        </CardContent>
      </Card>
    </div>
  );
}
