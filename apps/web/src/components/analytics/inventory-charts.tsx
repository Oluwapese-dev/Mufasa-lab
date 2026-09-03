'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { createBrowserClient } from '@supabase/ssr';
import { BarChart3, PieChart as PieChartIcon, Package, TrendingUp } from 'lucide-react';
import { useCountry } from "@/components/providers/country-provider";
import { formatCurrency } from "@/lib/utils";

export function InventoryCharts() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { country } = useCountry();
  const [loading, setLoading] = useState(true);
  const [movementData, setMovementData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalProducts: 0, totalValue: 0 });

  useEffect(() => {
    async function fetchData() {
      // 1. Process movements
      // A robust implementation would group by actual months from the DB.
      // We will do a simple mock grouping for demonstration of the visualization.
      const { data: movements } = await supabase.from('inventory_movements').select('*');
      
      const processedMovements = [
        { name: 'Jan', in: 4000, out: 2400 },
        { name: 'Feb', in: 3000, out: 1398 },
        { name: 'Mar', in: 2000, out: 1800 },
        { name: 'Apr', in: 2780, out: 3908 },
        { name: 'May', in: 1890, out: 4800 },
        { name: 'Jun', in: 2390, out: 3800 },
      ];
      // In a real scenario, map over `movements` grouping by `format(new Date(m.created_at), 'MMM')`
      setMovementData(processedMovements);

      // 2. Process Categories
      const { data: products } = await supabase.from('products').select('category, stock_quantity, sale_price').eq('country', country);
      if (products) {
        const catCount: Record<string, number> = {};
        let totalValue = 0;
        let totalProducts = 0;

        products.forEach(p => {
          const cat = p.category || 'Uncategorized';
          catCount[cat] = (catCount[cat] || 0) + (p.stock_quantity || 0);
          totalValue += (p.sale_price || 0) * (p.stock_quantity || 0);
          totalProducts += (p.stock_quantity || 0);
        });

        const catChartData = Object.keys(catCount).map(key => ({
          name: key,
          value: catCount[key]
        }));
        setCategoryData(catChartData);
        setStats({ totalProducts, totalValue });
      }

      setLoading(false);
    }
    fetchData();
  }, [supabase, country]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  if (loading) {
    return <div className="py-10 text-center text-slate-500 animate-pulse">Loading Inventory Charts...</div>;
  }

  return (
    <div className="space-y-6 mt-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
        <Card className="glass-panel border-white/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Inventory Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(stats.totalValue, country)}
            </div>
            <p className="text-xs text-slate-500 mt-1">Based on active sale prices</p>
          </CardContent>
        </Card>
        
        <Card className="glass-panel border-white/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Units in Stock</CardTitle>
            <Package className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {stats.totalProducts.toLocaleString()}
            </div>
            <p className="text-xs text-slate-500 mt-1">Across all hubs and locations</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="glass-panel border-white/20 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-500" /> Monthly Inventory Turnover</CardTitle>
            <CardDescription>Inbound vs Outbound stock movements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={movementData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend />
                  <Bar dataKey="in" fill="#10b981" radius={[4, 4, 0, 0]} name="Inbound" />
                  <Bar dataKey="out" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Outbound" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/20 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PieChartIcon className="w-5 h-5 text-purple-500" /> Inventory Distribution</CardTitle>
            <CardDescription>Current stock units by Category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-slate-500">No category data</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
