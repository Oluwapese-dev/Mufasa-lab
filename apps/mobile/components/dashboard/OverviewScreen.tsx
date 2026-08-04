import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  SafeAreaView
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LogoSpinner } from '../ui/LogoSpinner';
import { BlurView } from 'expo-blur';
import { supabase } from '../../lib/supabase';
import { ThemeColors } from '../../lib/theme';
import { GlassCard } from '../ui/GlassCard';
import { CallRep } from '../../lib/AuthContext';

interface Props {
  theme: ThemeColors;
  callRep: CallRep | null;
}

export function OverviewScreen({ theme, callRep }: Props) {
  const [loading, setLoading] = useState(true);
  
  const [myEarnings, setMyEarnings] = useState(0);
  const [myDeliveries, setMyDeliveries] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [cancelledOrdersCount, setCancelledOrdersCount] = useState(0);
  const [todayFollowupsCount, setTodayFollowupsCount] = useState(0);
  const [successRate, setSuccessRate] = useState(0);
  const [pipelineValue, setPipelineValue] = useState(0);
  const [aov, setAov] = useState(0);
  const [cancelRate, setCancelRate] = useState(0);
  const [bestSellingProduct, setBestSellingProduct] = useState('N/A');
  const [timeFilter, setTimeFilter] = useState<'TODAY' | 'WEEK' | 'MONTH' | 'ALL'>('ALL');

  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'DELIVERED' | 'PENDING' | 'CANCELLED' | 'FOLLOWUPS' | null>(null);

  const commissionRate = 0.05; // 5% default

  useEffect(() => {
    if (callRep?.id) {
      fetchMyStats();
    }
  }, [callRep]);

  const fetchMyStats = async () => {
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
          cancel_reason,
          scheduled_date,
          follow_up_comment,
          customers (first_name, last_name, phone, address, state),
          call_reps (name),
          logistics_partners!assigned_hub_id (company_name),
          order_items (product_name, quantity)
        `);
      
      // If not super admin, restrict to their own orders
      if (!callRep?.isSuperAdmin) {
        query = query.eq('assigned_call_rep_id', callRep?.id);
      }

      const { data, error } = await query;
      if (error) throw error;

      setAllOrders(data || []);
    } catch (err) {
      console.log('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    computeMetrics();
  }, [allOrders, timeFilter]);

  const computeMetrics = () => {
    let revenue = 0;
    let delivered = 0;
    let pending = 0;
    let pendingRev = 0;
    let cancelled = 0;
    let followups = 0;
    let handled = 0; // for success rate (delivered + cancelled today)
    let productCounts: Record<string, number> = {};

    const now = new Date();
    
    (allOrders || []).forEach((o: any) => {
      // Use updated_at for action-based statuses, otherwise created_at
      const dateToUse = o.updated_at ? new Date(o.updated_at) : new Date(o.created_at);
      
      let inTimeFrame = true;
      if (timeFilter === 'TODAY') {
        inTimeFrame = dateToUse.toDateString() === now.toDateString();
      } else if (timeFilter === 'WEEK') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        inTimeFrame = dateToUse >= weekAgo;
      } else if (timeFilter === 'MONTH') {
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        inTimeFrame = dateToUse >= monthAgo;
      }

      const status = o.status;

      if (status === 'DELIVERED') {
        if (inTimeFrame) {
          delivered += 1;
          revenue += (o.total_amount || 0);
          handled += 1;
          
          (o.order_items || []).forEach((item: any) => {
             const name = item.product_name;
             const qty = item.quantity || 1;
             if (name) {
               productCounts[name] = (productCounts[name] || 0) + qty;
             }
          });
        }
      } else if (['CANCELLED', 'RETURNED'].includes(status)) {
        if (inTimeFrame) {
          cancelled += 1;
          handled += 1;
        }
      } else if (['NEW', 'SCHEDULED', 'CONFIRMED'].includes(status)) {
        if (inTimeFrame) {
          pending += 1;
          pendingRev += (o.total_amount || 0);
        }
        
        if (status === 'SCHEDULED' && o.scheduled_date) {
           const schedDate = new Date(o.scheduled_date);
           // Follow-ups due today or overdue
           if (schedDate.toDateString() === now.toDateString() || schedDate < now) {
             followups += 1;
           }
        }
      }
    });

    setTotalRevenue(revenue);
    setMyDeliveries(delivered);
    setPendingOrdersCount(pending);
    setCancelledOrdersCount(cancelled);
    setTodayFollowupsCount(followups);
    setSuccessRate(handled > 0 ? Math.round((delivered / handled) * 100) : 0);
    setPipelineValue(pendingRev);
    setAov(delivered > 0 ? revenue / delivered : 0);
    setCancelRate(handled > 0 ? Math.round((cancelled / handled) * 100) : 0);
    
    let bestProduct = 'N/A';
    let maxQty = 0;
    for (const [name, qty] of Object.entries(productCounts)) {
        if (qty > maxQty) {
            maxQty = qty;
            bestProduct = name;
        }
    }
    setBestSellingProduct(bestProduct);
    
    if (!callRep?.isSuperAdmin) {
      setMyEarnings(revenue * commissionRate);
    }
  };

  const getFilteredOrders = () => {
    if (!selectedCategory) return [];
    const now = new Date();
    
    return allOrders.filter(o => {
      const dateToUse = o.updated_at ? new Date(o.updated_at) : new Date(o.created_at);
      
      let inTimeFrame = true;
      if (timeFilter === 'TODAY') {
        inTimeFrame = dateToUse.toDateString() === now.toDateString();
      } else if (timeFilter === 'WEEK') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        inTimeFrame = dateToUse >= weekAgo;
      } else if (timeFilter === 'MONTH') {
        const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        inTimeFrame = dateToUse >= monthAgo;
      }

      if (selectedCategory === 'DELIVERED') return o.status === 'DELIVERED' && inTimeFrame;
      if (selectedCategory === 'CANCELLED') return ['CANCELLED', 'RETURNED'].includes(o.status) && inTimeFrame;
      if (selectedCategory === 'PENDING') return ['NEW', 'SCHEDULED', 'CONFIRMED'].includes(o.status) && inTimeFrame;
      
      if (selectedCategory === 'FOLLOWUPS') {
         if (o.status !== 'SCHEDULED' || !o.scheduled_date) return false;
         const schedDate = new Date(o.scheduled_date);
         return schedDate.toDateString() === now.toDateString() || schedDate < now;
      }
      return false;
    });
  };

  const filteredOrders = getFilteredOrders();

  const renderModal = () => {
    if (!selectedCategory) return null;

    let title = '';
    if (selectedCategory === 'DELIVERED') title = 'Delivered Orders';
    if (selectedCategory === 'PENDING') title = 'Pending Tasks';
    if (selectedCategory === 'CANCELLED') title = 'Lost / Cancelled';
    if (selectedCategory === 'FOLLOWUPS') title = 'Today\'s Follow-ups';

    return (
      <Modal transparent visible={!!selectedCategory} animationType="slide" onRequestClose={() => setSelectedCategory(null)}>
        <View style={styles.modalOverlay}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={[styles.modalContent, { borderColor: theme.modalPanelBorder || theme.innerBoxBorder }]}>
              {Platform.OS === 'ios' ? (
                <BlurView
                  intensity={95}
                  tint={theme.mode === 'dark' ? 'dark' : 'light'}
                  style={[StyleSheet.absoluteFill, { backgroundColor: theme.mode === 'dark' ? 'rgba(10, 15, 30, 0.4)' : 'rgba(255, 255, 255, 0.6)' }]}
                />
              ) : (
                <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.mode === 'dark' ? 'rgba(10, 15, 30, 0.97)' : 'rgba(255, 255, 255, 0.97)' }]} />
              )}
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>{title}</Text>
                <TouchableOpacity onPress={() => setSelectedCategory(null)} style={styles.closeBtn}>
                  <Text style={{ color: theme.text, fontSize: 16 }}>✕</Text>
                </TouchableOpacity>
              </View>
              
              <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
                {filteredOrders.length === 0 ? (
                  <Text style={{ color: theme.textMuted, textAlign: 'center', marginTop: 20 }}>No orders found.</Text>
                ) : (
                  filteredOrders.map((o, idx) => {
                    const custName = o.customers ? `${o.customers.first_name || ''} ${o.customers.last_name || ''}`.trim() : 'Unknown';
                    const custPhone = o.customers?.phone || 'No Phone';
                    const repName = o.call_reps?.name || 'Unassigned';
                    const shortId = (o.id || '').slice(0, 8).toUpperCase();
                    const orderDate = o.created_at ? new Date(o.created_at).toLocaleDateString() : '';
                    const address = o.shipping_address || (o.customers ? `${o.customers.address || ''}, ${o.customers.state || ''}`.trim() : '') || 'No Address';
                    const items = (o.order_items || []).map((item: any) => `${item.quantity}x ${item.product_name}`).join(', ');
                    
                    return (
                      <View key={o.id || idx} style={[styles.orderItem, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder }]}>
                        <View style={styles.orderHeader}>
                          <View style={{ flex: 1, paddingRight: 8 }}>
                            <Text style={[styles.orderCust, { color: theme.text }]}>{custName}</Text>
                            <Text style={{ color: theme.textMuted, fontSize: 11, marginTop: 4 }}>
                              ID: {shortId} • Rep: {repName} • {orderDate}
                            </Text>
                          </View>
                          <Text style={[styles.orderStatus, { color: theme.primary }]}>{o.status}</Text>
                        </View>
                        
                        {(items.length > 0) && (
                          <View style={{ marginBottom: 8, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' }}>
                            <Text style={{ color: theme.text, fontSize: 13, marginBottom: 2 }}>🛒 {items}</Text>
                          </View>
                        )}
                        
                        {(o.status === 'CANCELLED' && o.cancel_reason) && (
                          <View style={{ marginBottom: 8, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' }}>
                            <Text style={{ color: '#ef4444', fontSize: 13, fontStyle: 'italic' }}>Reason: {o.cancel_reason}</Text>
                          </View>
                        )}
                        
                        {(o.status === 'SCHEDULED') && (
                          <View style={{ marginBottom: 8, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' }}>
                            {o.scheduled_date && (
                              <Text style={{ color: '#3b82f6', fontSize: 13, marginBottom: 2 }}>📅 Scheduled For: {new Date(o.scheduled_date).toLocaleString()}</Text>
                            )}
                            {o.follow_up_comment && (
                              <Text style={{ color: theme.textMuted, fontSize: 13, fontStyle: 'italic' }}>Note: {o.follow_up_comment}</Text>
                            )}
                          </View>
                        )}

                        <View style={{ marginBottom: 12 }}>
                          <Text style={{ color: theme.textMuted, fontSize: 12 }}>📍 {address.replace(/(^[,\s]+)|([,\s]+$)/g, '') || 'No Address'}</Text>
                        </View>

                        <View style={styles.orderFooter}>
                          <Text style={{ color: theme.textMuted, fontSize: 12 }}>📞 {custPhone}</Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ color: '#10b981', fontWeight: 'bold', marginRight: o.logistics_partners?.company_name ? 8 : 0 }}>
                              ₦{(o.total_amount || 0).toLocaleString()}
                            </Text>
                            {o.logistics_partners?.company_name && (
                              <Text style={{ color: theme.textMuted, fontSize: 11 }}>🏢 {o.logistics_partners.company_name}</Text>
                            )}
                          </View>
                        </View>
                      </View>
                    );
                  })
                )}
              </ScrollView>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    );
  };

  return (
    <>
      <ScrollView showsVerticalScrollIndicator={false}>
        {callRep?.isSuperAdmin ? (
          <GlassCard theme={theme} style={styles.cardContainer}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>📊 Executive Performance Overview</Text>
            <Text style={[styles.cardDesc, { color: theme.textMuted }]}>Live telemetry from ad funnels and fulfillment</Text>

          {/* Time Filter Bar */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 12, gap: 8 }}>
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
                <View style={{ marginBottom: 8 }}>
                  <View style={[styles.kpiBox, { backgroundColor: 'rgba(139, 92, 246, 0.1)', borderColor: 'rgba(139, 92, 246, 0.3)', borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 }]}>
                    <Text style={[styles.kpiLbl, { color: '#8b5cf6', fontSize: 13, marginBottom: 0 }]}>🏆 Best Selling Product</Text>
                    <Text style={[styles.kpiVal, { color: '#8b5cf6', fontSize: 14, textAlign: 'right', flex: 1, marginLeft: 10 }]} numberOfLines={1}>
                      {bestSellingProduct === 'N/A' ? 'None yet' : bestSellingProduct}
                    </Text>
                  </View>
                </View>

                <View style={styles.kpiGrid}>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('DELIVERED')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: theme.primary }]}>
                        ₦{totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Total Delivered Revenue</Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('DELIVERED')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: theme.primary }]}>
                        ₦{aov.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Avg. Order Value (AOV)</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                <View style={[styles.kpiGrid, { marginTop: 8 }]}>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('DELIVERED')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: theme.primary }]}>{myDeliveries}</Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Total Successful Deliveries</Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.kpiBoxWrapper}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#10b981' }]}>{successRate}%</Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Success Rate</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                <View style={[styles.kpiGrid, { marginTop: 8 }]}>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('PENDING')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#fbbf24' }]}>
                        ₦{pipelineValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Pipeline Value (Pending)</Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('PENDING')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#fbbf24' }]}>{pendingOrdersCount}</Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Active / Pending Orders</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                <View style={[styles.kpiGrid, { marginTop: 8 }]}>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('FOLLOWUPS')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#3b82f6' }]}>{todayFollowupsCount}</Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Today's Follow-ups</Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('CANCELLED')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#ef4444' }]}>{cancelledOrdersCount} <Text style={{fontSize: 14}}>({cancelRate}%)</Text></Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Cancelled / Returned</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </GlassCard>
        ) : (
          <GlassCard theme={theme} style={styles.cardContainer}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>💰 My Performance Overview</Text>
            <Text style={[styles.cardDesc, { color: theme.textMuted }]}>
              Your calculated commissions and overall task performance. Tap any metric to view the orders.
            </Text>

          {/* Time Filter Bar */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 12, gap: 8 }}>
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
                <TouchableOpacity onPress={() => setSelectedCategory('DELIVERED')} activeOpacity={0.8}>
                  <View style={[styles.mainKpi, { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.3)', borderWidth: 1 }]}>
                    <Text style={[styles.kpiVal, { color: '#10b981', fontSize: 28 }]}>
                      ₦{myEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Text>
                    <Text style={[styles.kpiLbl, { color: '#10b981' }]}>Total Earned Commissions</Text>
                  </View>
                </TouchableOpacity>
                
                <View style={{ marginBottom: 8 }}>
                  <View style={[styles.kpiBox, { backgroundColor: 'rgba(139, 92, 246, 0.1)', borderColor: 'rgba(139, 92, 246, 0.3)', borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 }]}>
                    <Text style={[styles.kpiLbl, { color: '#8b5cf6', fontSize: 13, marginBottom: 0 }]}>🏆 Best Selling Product</Text>
                    <Text style={[styles.kpiVal, { color: '#8b5cf6', fontSize: 14, textAlign: 'right', flex: 1, marginLeft: 10 }]} numberOfLines={1}>
                      {bestSellingProduct === 'N/A' ? 'None yet' : bestSellingProduct}
                    </Text>
                  </View>
                </View>

                <View style={styles.kpiGrid}>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('DELIVERED')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: theme.text }]}>
                        ₦{totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Generated Revenue</Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('DELIVERED')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: theme.text }]}>
                        ₦{aov.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Avg. Order Value</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                <View style={[styles.kpiGrid, { marginTop: 8 }]}>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('DELIVERED')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: theme.text }]}>{myDeliveries}</Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Delivered Orders</Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.kpiBoxWrapper}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#10b981' }]}>{successRate}%</Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Success Rate</Text>
                    </View>
                  </TouchableOpacity>
                </View>
                
                <View style={[styles.kpiGrid, { marginTop: 8 }]}>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('PENDING')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#fbbf24' }]}>
                        ₦{pipelineValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Pipeline Value</Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('PENDING')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#fbbf24' }]}>{pendingOrdersCount}</Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Pending Tasks</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                <View style={[styles.kpiGrid, { marginTop: 8 }]}>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('FOLLOWUPS')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#3b82f6' }]}>{todayFollowupsCount}</Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Today's Follow-ups</Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.kpiBoxWrapper} onPress={() => setSelectedCategory('CANCELLED')}>
                    <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                      <Text style={[styles.kpiVal, { color: '#ef4444' }]}>{cancelledOrdersCount} <Text style={{fontSize: 14}}>({cancelRate}%)</Text></Text>
                      <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Lost / Cancelled</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </GlassCard>
        )}
      </ScrollView>

      {renderModal()}
    </>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  cardDesc: {
    fontSize: 12,
    marginBottom: 16,
    marginTop: 2,
  },
  mainKpi: {
    padding: 24,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  kpiGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  kpiBoxWrapper: {
    flex: 1,
  },
  kpiBox: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  kpiVal: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  kpiLbl: {
    fontSize: 10,
    marginTop: 4,
    textAlign: 'center'
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    flex: 1,
    marginTop: 60,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeBtn: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
  },
  orderItem: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  orderCust: {
    fontWeight: 'bold',
    fontSize: 15,
  },
  orderStatus: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  }
});
