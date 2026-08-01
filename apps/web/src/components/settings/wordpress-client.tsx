'use client';

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Copy, Code, Link, Globe, Info, Plus, Trash2 } from "lucide-react";

interface Product {
  id: string;
  name: string;
  sale_price: number;
}

interface DiscountTier {
  quantity: number;
  discount: number;
}

export function WordPressClient({ products }: { products: Product[] }) {
  const [activeTab, setActiveTab] = useState<'iframe' | 'webhook'>('iframe');
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || "");
  const [customPrice, setCustomPrice] = useState<string>("");
  const [discountType, setDiscountType] = useState<'flat' | 'percent'>('percent');
  const [discountTiers, setDiscountTiers] = useState<DiscountTier[]>([
    { quantity: 1, discount: 10 },
    { quantity: 3, discount: 15 }
  ]);
  const [redirectUrl, setRedirectUrl] = useState("");
  const [embedCode, setEmbedCode] = useState("");
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [hostUrl, setHostUrl] = useState("https://your-crm-domain.com");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHostUrl(window.location.origin);
    }
  }, []);

  const selectedProduct = products.find(p => p.id === selectedProductId);

  // Add a new tier
  const handleAddTier = () => {
    setDiscountTiers([...discountTiers, { quantity: 1, discount: 0 }]);
  };

  // Remove a tier
  const handleRemoveTier = (index: number) => {
    const updated = discountTiers.filter((_, i) => i !== index);
    setDiscountTiers(updated);
  };

  // Update a tier
  const handleUpdateTier = (index: number, field: keyof DiscountTier, value: number) => {
    const updated = discountTiers.map((tier, i) => {
      if (i === index) {
        return { ...tier, [field]: value };
      }
      return tier;
    });
    setDiscountTiers(updated);
  };

  // Generate Embed Code
  useEffect(() => {
    if (!selectedProductId) return;

    let queryParts = [`product_id=${selectedProductId}`];
    if (customPrice) queryParts.push(`price=${customPrice}`);
    
    // Serialize discount tiers, e.g. 1:10,3:15
    if (discountTiers.length > 0) {
      const serializedTiers = discountTiers
        .map(t => `${t.quantity}:${t.discount}`)
        .join(",");
      queryParts.push(`discount_tiers=${serializedTiers}`);
      queryParts.push(`discount_type=${discountType}`);
    }
    if (redirectUrl) queryParts.push(`redirect_url=${encodeURIComponent(redirectUrl)}`);

    const url = `${hostUrl}/embed/funnel-form?${queryParts.join("&")}`;
    const iframeId = `mufasa-iframe-${Math.floor(Math.random() * 10000)}`;
    const iframeTag = `<iframe id="${iframeId}" src="${url}" width="100%" height="680" style="border:none;background:transparent;border-radius:16px;transition:height 0.15s ease;" scrolling="auto"></iframe>
<script>
  window.addEventListener('message', function(e) {
    if (e.data && e.data.type === 'mufasa-resize') {
      const frame = document.getElementById('${iframeId}');
      if (frame && e.data.height) {
        frame.style.height = e.data.height + 'px';
      }
    }
  });
</script>`;
    
    setEmbedCode(iframeTag);
  }, [selectedProductId, customPrice, discountTiers, discountType, redirectUrl, hostUrl]);

  const copyToClipboard = (text: string, type: 'embed' | 'webhook') => {
    navigator.clipboard.writeText(text);
    if (type === 'embed') {
      setCopiedEmbed(true);
      setTimeout(() => setCopiedEmbed(false), 2000);
    } else {
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 2000);
    }
  };

  const webhookUrl = `${hostUrl}/api/orders`;

  return (
    <div className="space-y-6 max-w-4xl font-sans text-slate-900 dark:text-white">
      {/* Simple Custom Tab Bar */}
      <div className="flex border-b border-slate-200 dark:border-white/10 pb-px">
        <button
          onClick={() => setActiveTab('iframe')}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-all duration-200 ${
            activeTab === 'iframe'
              ? 'border-blue-500 text-blue-600 dark:text-blue-400 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          1. Iframe Embed Builder
        </button>
        <button
          onClick={() => setActiveTab('webhook')}
          className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-all duration-200 ${
            activeTab === 'webhook'
              ? 'border-blue-500 text-blue-600 dark:text-blue-400 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          2. Elementor Webhook Configuration
        </button>
      </div>

      {/* 1. IFRAME EMBED BUILDER */}
      {activeTab === 'iframe' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Builder Controls */}
          <Card className="glass-panel border-white/20 md:col-span-1 shadow-md bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs uppercase tracking-wider font-mono font-bold text-slate-500 dark:text-slate-400">Embed Config</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Select Product</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => {
                    setSelectedProductId(e.target.value);
                    const prod = products.find(p => p.id === e.target.value);
                    setCustomPrice(prod ? prod.sale_price.toString() : "");
                  }}
                  className="w-full mt-1.5 p-2.5 rounded-lg bg-white/40 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id} className="dark:bg-slate-900">{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Custom Promo Price (₦)</label>
                <input
                  type="number"
                  placeholder={selectedProduct?.sale_price.toString() || "0"}
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  className="w-full mt-1.5 p-2.5 rounded-lg bg-white/40 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="border-t border-slate-200 dark:border-white/10 pt-3">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Discount Plan / Tiers</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as 'flat' | 'percent')}
                    className="p-1 rounded bg-white/40 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 text-[10px] text-slate-900 dark:text-white font-bold"
                  >
                    <option value="percent">% Percent</option>
                    <option value="flat">₦ Flat</option>
                  </select>
                </div>

                <div className="space-y-2">
                  {discountTiers.map((tier, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 bg-slate-100/50 dark:bg-slate-950/20 p-2 rounded-lg border border-slate-200/50 dark:border-white/5">
                      <div className="flex-1">
                        <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-bold">Min Qty</span>
                        <input
                          type="number"
                          min="1"
                          value={tier.quantity}
                          onChange={(e) => handleUpdateTier(idx, 'quantity', parseInt(e.target.value) || 1)}
                          className="w-full bg-transparent border-none text-xs focus:outline-none font-semibold text-slate-800 dark:text-white"
                        />
                      </div>
                      <div className="flex-1 border-l border-slate-200 dark:border-white/10 pl-2">
                        <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-bold">
                          {discountType === 'percent' ? 'Discount %' : 'Discount ₦'}
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={tier.discount}
                          onChange={(e) => handleUpdateTier(idx, 'discount', parseFloat(e.target.value) || 0)}
                          className="w-full bg-transparent border-none text-xs focus:outline-none font-semibold text-slate-800 dark:text-white"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveTier(idx)}
                        className="p-1 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleAddTier}
                  className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 hover:bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="h-3 w-3" /> Add Discount Tier
                </button>
              </div>

              <div className="border-t border-slate-200 dark:border-white/10 pt-3">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Thank You / Redirect URL</label>
                <input
                  type="url"
                  placeholder="https://mysite.com/thank-you"
                  value={redirectUrl}
                  onChange={(e) => setRedirectUrl(e.target.value)}
                  className="w-full mt-1.5 p-2.5 rounded-lg bg-white/40 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
                <p className="text-[10px] text-slate-400 mt-1">If blank, standard inline "Order Confirmed" screen is displayed.</p>
              </div>
            </CardContent>
          </Card>

          {/* Generated Code & Instructions */}
          <div className="md:col-span-2 space-y-6">
            <Card className="glass-panel border-white/20 shadow-md bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Code className="h-4 w-4 text-blue-500" /> HTML Iframe Snippet
                </CardTitle>
                <CardDescription className="text-xs">
                  Copy and paste this HTML snippet into WordPress using the **HTML Widget** in Elementor.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="relative">
                  <pre className="bg-slate-950 text-slate-300 p-4 rounded-xl text-xs overflow-x-auto font-mono whitespace-pre-wrap select-all border border-white/10 pr-12 leading-relaxed">
                    {embedCode}
                  </pre>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => copyToClipboard(embedCode, 'embed')}
                    className="absolute right-2 top-2 h-8 w-8 hover:bg-white/10 text-slate-400 hover:text-white"
                  >
                    {copiedEmbed ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-panel border-white/20 shadow-md bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Globe className="h-4 w-4 text-purple-500" /> WordPress Setup Guide
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex gap-2">
                  <div className="font-bold text-slate-800 dark:text-white">Step 1:</div>
                  <div>Open your WordPress landing page builder (Elementor/Divi/Gutenberg).</div>
                </div>
                <div className="flex gap-2">
                  <div className="font-bold text-slate-800 dark:text-white">Step 2:</div>
                  <div>Search for the **HTML** widget or block, and drag it onto your page layout.</div>
                </div>
                <div className="flex gap-2">
                  <div className="font-bold text-slate-800 dark:text-white">Step 3:</div>
                  <div>Paste the generated code snippet above inside the HTML editor.</div>
                </div>
                <div className="flex gap-2">
                  <div className="font-bold text-slate-800 dark:text-white">Step 4:</div>
                  <div>Publish the page. Customers will now see a seamless, responsive checkout form that maps orders directly here.</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* 2. ELEMENTOR WEBHOOK CONFIG */}
      {activeTab === 'webhook' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Endpoint Details */}
          <Card className="glass-panel border-white/20 md:col-span-1 shadow-md bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs uppercase tracking-wider font-mono font-bold text-slate-400">API Endpoint</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="space-y-1">
                <span className="font-bold text-slate-500">Method:</span>
                <Badge className="ml-2 bg-emerald-500/10 text-emerald-600 border-emerald-500/20 font-bold">POST</Badge>
              </div>
              <div className="space-y-1.5">
                <span className="font-bold text-slate-500">Webhook URL:</span>
                <div className="flex items-center gap-1.5 p-2 bg-slate-100 dark:bg-slate-950/40 rounded-lg border border-slate-200 dark:border-slate-800">
                  <span className="font-mono text-[10px] truncate shrink-0 max-w-[150px]">{webhookUrl}</span>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => copyToClipboard(webhookUrl, 'webhook')}
                    className="h-6 w-6 hover:bg-slate-200 dark:hover:bg-white/10 ml-auto"
                  >
                    {copiedWebhook ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  </Button>
                </div>
              </div>
              <div className="flex items-start gap-1.5 text-[10px] text-slate-400 bg-blue-500/5 p-2 rounded-lg border border-blue-500/10">
                <Info className="h-4 w-4 shrink-0 text-blue-500 mt-0.5" />
                <span>Elementor forms send fields automatically. Map your form fields to match the parameters on the right.</span>
              </div>
            </CardContent>
          </Card>

          {/* Mapping parameters & instructions */}
          <div className="md:col-span-2 space-y-6">
            <Card className="glass-panel border-white/20 shadow-md bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Link className="h-4 w-4 text-emerald-500" /> Elementor Form Field Mapping
                </CardTitle>
                <CardDescription className="text-xs">
                  Change the Form Field **"ID"** in Elementor under Form Field &rarr; Advanced &rarr; Custom ID to match these keys.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="border-t border-slate-200 dark:border-white/10">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-slate-100/40 dark:bg-slate-900/40 border-b border-slate-200 dark:border-white/10">
                        <th className="p-3 font-bold">Elementor Field ID</th>
                        <th className="p-3 font-bold">Type</th>
                        <th className="p-3 font-bold">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-100 dark:border-white/5">
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">firstName</td>
                        <td className="p-3 text-slate-400">String</td>
                        <td className="p-3 text-slate-500">Customer's First name. (Required)</td>
                      </tr>
                      <tr className="border-b border-slate-100 dark:border-white/5">
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">lastName</td>
                        <td className="p-3 text-slate-400">String</td>
                        <td className="p-3 text-slate-500">Customer's Last name. (Required)</td>
                      </tr>
                      <tr className="border-b border-slate-100 dark:border-white/5">
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">phone</td>
                        <td className="p-3 text-slate-400">String</td>
                        <td className="p-3 text-slate-500">Mobile contact number. (Required)</td>
                      </tr>
                      <tr className="border-b border-slate-100 dark:border-white/5">
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">whatsapp</td>
                        <td className="p-3 text-slate-400">String</td>
                        <td className="p-3 text-slate-500">WhatsApp number. (Required)</td>
                      </tr>
                      <tr className="border-b border-slate-100 dark:border-white/5">
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">address</td>
                        <td className="p-3 text-slate-400">String</td>
                        <td className="p-3 text-slate-500">Full shipping address. (Required)</td>
                      </tr>
                      <tr className="border-b border-slate-100 dark:border-white/5">
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">state</td>
                        <td className="p-3 text-slate-400">String</td>
                        <td className="p-3 text-slate-500">Customer state (e.g. Lagos, Rivers) for automatic routing.</td>
                      </tr>
                      <tr className="border-b border-slate-100 dark:border-white/5">
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">product_id</td>
                        <td className="p-3 text-slate-400">String (UUID)</td>
                        <td className="p-3 text-slate-500">Product UUID to resolve name and catalog pricing.</td>
                      </tr>
                      <tr className="border-b border-slate-100 dark:border-white/5">
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">price</td>
                        <td className="p-3 text-slate-400">Number</td>
                        <td className="p-3 text-slate-500">Custom promo product price (overrides catalog price).</td>
                      </tr>
                      <tr className="border-b border-slate-100 dark:border-white/5">
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">discount_tiers</td>
                        <td className="p-3 text-slate-400">String</td>
                        <td className="p-3 text-slate-500">Serialized discount plan, e.g. 1:10,3:15</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-blue-400">quantity</td>
                        <td className="p-3 text-slate-400">Number</td>
                        <td className="p-3 text-slate-500">Order quantity multiplier. Default is 1.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
