import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LogoSpinner } from '../ui/LogoSpinner';
import { supabase } from '../../lib/supabase';
import { ThemeColors } from '../../lib/theme';
import { GlassCard } from '../ui/GlassCard';
import { CallRep } from '../../lib/AuthContext';

interface Props {
  theme: ThemeColors;
  callRep: CallRep | null;
}

export function AnalyticsScreen({ theme, callRep }: Props) {
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState<'TODAY' | 'WEEK' | 'MONTH' | 'ALL'>('ALL');
  
  const [allOrders, setAllOrders] = useState<any[]>([]);
  
  // Computed Stats
  const [productStats, setProductStats] = useState<any[]>([]);
  const [regionStats, setRegionStats] = useState<any[]>([]);
  const [repStats, setRepStats] = useState<any[]>([]);
  
  useEffect(() => {
    if (callRep?.id) {
      fetchAnalyticsData();
    }
  }, [callRep]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('orders')
        .select(`
          id, 
          status, 
          total_amount, 
          created_at, 
          updated_at,
          shipping_address,
          customers (state),
          call_reps (name),
          order_items (product_name, quantity)
        `);

      if (!callRep?.isSuperAdmin) {
        query = query.eq('assigned_call_rep_id', callRep?.id);
      }

      const { data, error } = await query;
      if (error) throw error;
      setAllOrders(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    computeAnalytics();
  }, [allOrders, timeFilter]);

  const computeAnalytics = () => {
    const now = new Date();
    
    // Aggregation maps
    const products: Record<string, { qty: number, rev: number }> = {};
    const regions: Record<string, { total: number, delivered: number, rev: number }> = {};
    const reps: Record<string, { handled: number, delivered: number, rev: number }> = {};
    
    allOrders.forEach(o => {
      const dateToUse = o.status === 'PENDING' || o.status === 'ACTIVE' 
        ? new Date(o.updated_at || o.created_at) 
        : new Date(o.updated_at || o.created_at);
        
      let inTimeFrame = false;
      if (timeFilter === 'TODAY') {
        inTimeFrame = dateToUse.toDateString() === now.toDateString();
      } else if (timeFilter === 'WEEK') {
        const weekAgo = new Date();
        weekAgo.setDate(now.getDate() - 7);
        inTimeFrame = dateToUse >= weekAgo;
      } else if (timeFilter === 'MONTH') {
        const monthAgo = new Date();
        monthAgo.setMonth(now.getMonth() - 1);
        inTimeFrame = dateToUse >= monthAgo;
      } else {
        inTimeFrame = true;
      }
      
      if (!inTimeFrame) return;

      const state = o.customers?.state || 'Unknown';
      const repName = o.call_reps?.name || 'Unassigned';
      
      // Initialize region
      if (!regions[state]) regions[state] = { total: 0, delivered: 0, rev: 0 };
      regions[state].total += 1;
      
      // Initialize rep
      if (!reps[repName]) reps[repName] = { handled: 0, delivered: 0, rev: 0 };
      
      if (['DELIVERED', 'CANCELLED', 'RETURNED'].includes(o.status)) {
        reps[repName].handled += 1;
      }

      if (o.status === 'DELIVERED') {
        const amount = o.total_amount || 0;
        
        regions[state].delivered += 1;
        regions[state].rev += amount;
        
        reps[repName].delivered += 1;
        reps[repName].rev += amount;

        (o.order_items || []).forEach((item: any) => {
           const name = item.product_name;
           const qty = item.quantity || 1;
           if (name) {
             if (!products[name]) products[name] = { qty: 0, rev: 0 };
             products[name].qty += qty;
           }
        });
      }
    });

    // Convert to sorted arrays
    const pArr = Object.entries(products)
      .map(([name, stats]) => ({ name, qty: stats.qty }))
      .sort((a, b) => b.qty - a.qty);
      
    const rArr = Object.entries(regions)
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.rev - a.rev);
      
    const repArr = Object.entries(reps)
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.rev - a.rev);

    setProductStats(pArr);
    setRegionStats(rArr);
    setRepStats(repArr);
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <GlassCard theme={theme} style={styles.cardContainer}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>📈 Deep Analytics & Reports</Text>
        <Text style={[styles.cardDesc, { color: theme.textMuted }]}>
          Detailed insights into product, regional, and rep performance.
        </Text>

        {/* Time Filter Bar */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 20, gap: 8 }}>
          {['TODAY', 'WEEK', 'MONTH', 'ALL'].map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setTimeFilter(f as any)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
                backgroundColor: timeFilter === f ? theme.primary : 'rgba(255,255,255,0.05)',
                borderWidth: 1,
                borderColor: timeFilter === f ? theme.primary : theme.innerBoxBorder
              }}
            >
              <Text style={{ fontSize: 11, color: timeFilter === f ? '#fff' : theme.textMuted, fontWeight: 'bold' }}>
                {f === 'TODAY' ? 'Today' : f === 'WEEK' ? 'This Week' : f === 'MONTH' ? 'This Month' : 'All Time'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <LogoSpinner size={120} isDark={theme.mode !== 'light'} style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 300 }} />
        ) : (
          <>
            {/* Products */}
            <View style={{ marginBottom: 24 }}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Product Performance (Delivered)</Text>
              {productStats.length === 0 ? (
                 <Text style={{ color: theme.textMuted, fontSize: 13, fontStyle: 'italic' }}>No products sold in this period.</Text>
              ) : (
                productStats.map((p, i) => (
                  <View key={i} style={[styles.listItem, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder }]}>
                    <Text style={{ color: theme.text, flex: 1 }}>{p.name}</Text>
                    <Text style={{ color: theme.primary, fontWeight: 'bold' }}>{p.qty} units</Text>
                  </View>
                ))
              )}
            </View>

            {/* Regions */}
            <View style={{ marginBottom: 24 }}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Regional Breakdown</Text>
              {regionStats.length === 0 ? (
                 <Text style={{ color: theme.textMuted, fontSize: 13, fontStyle: 'italic' }}>No data in this period.</Text>
              ) : (
                regionStats.map((r, i) => {
                  const sRate = r.total > 0 ? Math.round((r.delivered / r.total) * 100) : 0;
                  return (
                    <View key={i} style={[styles.listItem, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: theme.text, fontWeight: 'bold', marginBottom: 4 }}>{r.name}</Text>
                        <Text style={{ color: theme.textMuted, fontSize: 12 }}>Delivered: {r.delivered} / {r.total} ({sRate}%)</Text>
                      </View>
                      <Text style={{ color: '#10b981', fontWeight: 'bold' }}>
                        ₦{r.rev.toLocaleString()}
                      </Text>
                    </View>
                  )
                })
              )}
            </View>

            {/* Reps (Admin Only) */}
            {callRep?.isSuperAdmin && (
              <View style={{ marginBottom: 24 }}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Rep Leaderboard</Text>
                {repStats.length === 0 ? (
                   <Text style={{ color: theme.textMuted, fontSize: 13, fontStyle: 'italic' }}>No data in this period.</Text>
                ) : (
                  repStats.map((r, i) => {
                    const sRate = r.handled > 0 ? Math.round((r.delivered / r.handled) * 100) : 0;
                    return (
                      <View key={i} style={[styles.listItem, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder }]}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: theme.text, fontWeight: 'bold', marginBottom: 4 }}>
                            {i === 0 ? '🥇 ' : i === 1 ? '🥈 ' : i === 2 ? '🥉 ' : ''}{r.name}
                          </Text>
                          <Text style={{ color: theme.textMuted, fontSize: 12 }}>Success Rate: {sRate}% ({r.delivered} closed)</Text>
                        </View>
                        <Text style={{ color: '#10b981', fontWeight: 'bold' }}>
                          ₦{r.rev.toLocaleString()}
                        </Text>
                      </View>
                    )
                  })
                )}
              </View>
            )}
          </>
        )}
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    margin: 16,
    padding: 20,
    borderRadius: 24,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 8,
  }
});
