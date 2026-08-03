import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { supabase } from '../../lib/supabase';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LogoSpinner } from '../ui/LogoSpinner';
import { ThemeColors } from '../../lib/theme';
import { GlassCard } from '../ui/GlassCard';

interface Props {
  theme: ThemeColors;
}

interface RepEarnings {
  repId: string;
  repName: string;
  totalDeliveries: number;
  totalRevenue: number;
  earnings: number;
}

export function StaffCommissionsScreen({ theme }: Props) {
  const [earnings, setEarnings] = useState<RepEarnings[]>([]);
  const [loading, setLoading] = useState(true);
  const [commissionRate, setCommissionRate] = useState(0.05); // Default 5%
  const isDark = theme.mode !== 'light';

  useEffect(() => {
    fetchCommissions();
  }, [commissionRate]);

  const fetchCommissions = async () => {
    setLoading(true);
    try {
      // Query all delivered orders with assigned call reps
      const { data, error } = await supabase
        .from('orders')
        .select(`
          total_amount,
          assigned_call_rep_id,
          call_reps ( name )
        `)
        .eq('status', 'DELIVERED')
        .not('assigned_call_rep_id', 'is', null);

      if (error) throw error;

      const repMap: Record<string, RepEarnings> = {};

      (data || []).forEach((order: any) => {
        const repId = order.assigned_call_rep_id;
        const repName = order.call_reps?.name || 'Unknown Rep';
        const amount = order.total_amount || 0;

        if (!repMap[repId]) {
          repMap[repId] = {
            repId,
            repName,
            totalDeliveries: 0,
            totalRevenue: 0,
            earnings: 0,
          };
        }

        repMap[repId].totalDeliveries += 1;
        repMap[repId].totalRevenue += amount;
        repMap[repId].earnings += (amount * commissionRate);
      });

      // Convert to array and sort by earnings descending
      const earningsArr = Object.values(repMap).sort((a, b) => b.earnings - a.earnings);
      setEarnings(earningsArr);
    } catch (err: any) {
      console.error('Error fetching commissions:', err.message);
      Alert.alert('Error', 'Failed to fetch commissions data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <GlassCard theme={theme} style={styles.cardContainer}>
        <View style={styles.headerRow}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>👑 Staff Commissions</Text>
          <TouchableOpacity onPress={fetchCommissions}>
            <View style={[styles.refreshBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.refreshText}>● REFRESH</Text>
            </View>
          </TouchableOpacity>
        </View>
        <Text style={[styles.cardDesc, { color: theme.textMuted }]}>
          Earnings calculated based on successful deliveries. Currently set at {(commissionRate * 100).toFixed(0)}% of total order value.
        </Text>

        <View style={styles.rateContainer}>
          <TouchableOpacity 
            style={[styles.rateBtn, commissionRate === 0.05 && { backgroundColor: theme.primary }]}
            onPress={() => setCommissionRate(0.05)}
          >
            <Text style={[styles.rateBtnText, commissionRate === 0.05 && { color: '#fff' }]}>5% Rate</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.rateBtn, commissionRate === 0.10 && { backgroundColor: theme.primary }]}
            onPress={() => setCommissionRate(0.10)}
          >
            <Text style={[styles.rateBtnText, commissionRate === 0.10 && { color: '#fff' }]}>10% Rate</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.rateBtn, commissionRate === 0.15 && { backgroundColor: theme.primary }]}
            onPress={() => setCommissionRate(0.15)}
          >
            <Text style={[styles.rateBtnText, commissionRate === 0.15 && { color: '#fff' }]}>15% Rate</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <LogoSpinner size={180} isDark={theme.mode !== 'light'} style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 300 }} />
        ) : earnings.length === 0 ? (
          <Text style={{ color: theme.textMuted, textAlign: 'center', marginVertical: 40 }}>
            No delivered orders found for any call reps.
          </Text>
        ) : (
          earnings.map((rep, index) => (
            <View
              key={rep.repId}
              style={[
                styles.itemBox,
                {
                  backgroundColor: theme.innerBoxBg,
                  borderColor: theme.innerBoxBorder,
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.rankBadge}>#{index + 1}</Text>
                  <Text style={[styles.itemTitle, { color: theme.text }]}>{rep.repName}</Text>
                </View>
                <Text style={[styles.itemEarned, { color: '#34d399' }]}>
                  +₦{rep.earnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
              </View>
              
              <View style={styles.detailsGrid}>
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLbl, { color: theme.textMuted }]}>Delivered</Text>
                  <Text style={[styles.detailVal, { color: theme.text }]}>{rep.totalDeliveries} Orders</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={[styles.detailLbl, { color: theme.textMuted }]}>Revenue</Text>
                  <Text style={[styles.detailVal, { color: theme.text }]}>₦{rep.totalRevenue.toLocaleString()}</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  refreshBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  refreshText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardDesc: {
    fontSize: 12,
    marginBottom: 16,
    marginTop: 2,
  },
  rateContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  rateBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)'
  },
  rateBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#9ca3af'
  },
  itemBox: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rankBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    color: '#fbbf24',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 'bold',
    marginRight: 8,
    overflow: 'hidden'
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemEarned: {
    fontSize: 18,
    fontWeight: '900',
  },
  detailsGrid: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    paddingTop: 10,
  },
  detailItem: {
    flex: 1,
  },
  detailLbl: {
    fontSize: 11,
    marginBottom: 2,
  },
  detailVal: {
    fontSize: 13,
    fontWeight: 'bold',
  },
});
