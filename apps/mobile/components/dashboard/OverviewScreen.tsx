import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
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

  const commissionRate = 0.05; // 5% default

  useEffect(() => {
    if (callRep?.id) {
      fetchMyStats();
    }
  }, [callRep]);

  const fetchMyStats = async () => {
    setLoading(true);
    try {
      if (callRep?.isSuperAdmin) {
        // Super admin sees global stats
        const { data } = await supabase
          .from('orders')
          .select('total_amount')
          .eq('status', 'DELIVERED');
          
        let revenue = 0;
        (data || []).forEach((o: any) => revenue += (o.total_amount || 0));
        setTotalRevenue(revenue);
        setMyDeliveries((data || []).length);
      } else {
        // Call rep sees their own stats
        const { data } = await supabase
          .from('orders')
          .select('total_amount')
          .eq('status', 'DELIVERED')
          .eq('assigned_call_rep_id', callRep?.id);

        let revenue = 0;
        (data || []).forEach((o: any) => revenue += (o.total_amount || 0));
        setTotalRevenue(revenue);
        setMyDeliveries((data || []).length);
        setMyEarnings(revenue * commissionRate);
      }
    } catch (err) {
      console.log('Error fetching stats:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      {callRep?.isSuperAdmin ? (
        <GlassCard theme={theme} style={styles.cardContainer}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>📊 Executive Performance Overview</Text>
          <Text style={[styles.cardDesc, { color: theme.textMuted }]}>Live telemetry from ad funnels and fulfillment</Text>
          {loading ? (
            <ActivityIndicator size="small" color={theme.primary} style={{ marginVertical: 20 }} />
          ) : (
            <View style={styles.kpiGrid}>
              <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                <Text style={[styles.kpiVal, { color: theme.primary }]}>
                  ₦{totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </Text>
                <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Total Delivered Revenue</Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                <Text style={[styles.kpiVal, { color: theme.primary }]}>{myDeliveries}</Text>
                <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Total Successful Deliveries</Text>
              </View>
            </View>
          )}
        </GlassCard>
      ) : (
        <GlassCard theme={theme} style={styles.cardContainer}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>💰 My Earnings Overview</Text>
          <Text style={[styles.cardDesc, { color: theme.textMuted }]}>
            Your calculated commissions from successfully delivered orders.
          </Text>
          {loading ? (
            <ActivityIndicator size="small" color={theme.primary} style={{ marginVertical: 20 }} />
          ) : (
            <>
              <View style={[styles.mainKpi, { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.3)', borderWidth: 1 }]}>
                <Text style={[styles.kpiVal, { color: '#10b981', fontSize: 28 }]}>
                  ₦{myEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
                <Text style={[styles.kpiLbl, { color: '#10b981' }]}>Total Earned Commissions</Text>
              </View>

              <View style={styles.kpiGrid}>
                <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                  <Text style={[styles.kpiVal, { color: theme.text }]}>{myDeliveries}</Text>
                  <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Delivered Orders</Text>
                </View>
                <View style={[styles.kpiBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder, borderWidth: 1 }]}>
                  <Text style={[styles.kpiVal, { color: theme.text }]}>
                    ₦{totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </Text>
                  <Text style={[styles.kpiLbl, { color: theme.textMuted }]}>Generated Revenue</Text>
                </View>
              </View>
            </>
          )}
        </GlassCard>
      )}
    </ScrollView>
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
  },
});
