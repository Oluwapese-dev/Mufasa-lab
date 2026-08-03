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
import { LogoSpinner } from '../ui/LogoSpinner';

interface Props {
  theme: ThemeColors;
}

export function FunnelsScreen({ theme }: Props) {
  const [loading, setLoading] = useState(true);
  
  const [totalAdSpend, setTotalAdSpend] = useState(150000); // Default placeholder
  const [leadsCount, setLeadsCount] = useState(0);
  const [confirmedOrders, setConfirmedOrders] = useState(0);
  const [deliveredOrders, setDeliveredOrders] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    fetchFunnelData();
  }, []);

  const fetchFunnelData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Ad Campaigns Spend
      const { data: campaigns } = await supabase.from('ad_campaigns').select('ad_spend');
      let spend = 150000;
      if (campaigns && campaigns.length > 0) {
        spend = campaigns.reduce((sum, c) => sum + (Number(c.ad_spend) || 0), 0);
        if (spend === 0) spend = 150000; // Use placeholder if 0
      }
      setTotalAdSpend(spend);

      // 2. Fetch Leads Count
      const { count: lCount } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true });
      
      setLeadsCount(lCount || 250); // Default placeholder if 0

      // 3. Fetch Orders
      const { data: orders } = await supabase.from('orders').select('status, total_amount');
      
      if (orders) {
        const confirmed = orders.filter(o => ['CONFIRMED', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED'].includes(o.status)).length;
        const delivered = orders.filter(o => o.status === 'DELIVERED');
        
        setConfirmedOrders(confirmed);
        setDeliveredOrders(delivered.length);
        
        const rev = delivered.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
        setTotalRevenue(rev);
      }

    } catch (e) {
      console.error('Error fetching funnel data', e);
    } finally {
      setLoading(false);
    }
  };

  const cpl = leadsCount > 0 ? totalAdSpend / leadsCount : 0;
  const cpa = deliveredOrders > 0 ? totalAdSpend / deliveredOrders : 0;
  const roas = totalAdSpend > 0 ? totalRevenue / totalAdSpend : 0;

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <GlassCard theme={theme} style={styles.cardContainer}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>🎯 Ad ROAS & Funnels</Text>
        <Text style={[styles.cardDesc, { color: theme.textMuted }]}>
          Track your marketing ROI and conversion pipeline from top to bottom.
        </Text>

        {loading ? (
          <LogoSpinner size={180} isDark={theme.mode !== 'light'} style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 300 }} />
        ) : (
          <>
            {/* KPI Metrics */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
              <View style={[styles.metricBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder }]}>
                <Text style={[styles.metricValue, { color: '#3b82f6' }]}>{roas.toFixed(2)}x</Text>
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>ROAS</Text>
              </View>
              <View style={[styles.metricBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder }]}>
                <Text style={[styles.metricValue, { color: '#eab308' }]}>₦{Math.round(cpa).toLocaleString()}</Text>
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>Cost Per Acquisition (CPA)</Text>
              </View>
              <View style={[styles.metricBox, { backgroundColor: theme.innerBoxBg, borderColor: theme.innerBoxBorder }]}>
                <Text style={[styles.metricValue, { color: '#f97316' }]}>₦{Math.round(cpl).toLocaleString()}</Text>
                <Text style={[styles.metricLabel, { color: theme.textMuted }]}>Cost Per Lead (CPL)</Text>
              </View>
            </View>

            {/* Funnel Visualization */}
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Conversion Pipeline</Text>
            
            <View style={styles.funnelContainer}>
              {/* Stage 1: Ad Spend */}
              <View style={[styles.funnelStage, { width: '100%', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderColor: 'rgba(59, 130, 246, 0.3)', borderTopLeftRadius: 16, borderTopRightRadius: 16 }]}>
                <Text style={[styles.funnelStageTitle, { color: theme.text }]}>Marketing Spend</Text>
                <Text style={[styles.funnelStageValue, { color: '#3b82f6' }]}>₦{totalAdSpend.toLocaleString()}</Text>
              </View>

              {/* Stage 2: Leads */}
              <View style={[styles.funnelStage, { width: '90%', backgroundColor: 'rgba(249, 115, 22, 0.1)', borderColor: 'rgba(249, 115, 22, 0.3)' }]}>
                <Text style={[styles.funnelStageTitle, { color: theme.text }]}>Leads Generated</Text>
                <Text style={[styles.funnelStageValue, { color: '#f97316' }]}>{leadsCount.toLocaleString()}</Text>
              </View>

              {/* Stage 3: Confirmed */}
              <View style={[styles.funnelStage, { width: '75%', backgroundColor: 'rgba(234, 179, 8, 0.1)', borderColor: 'rgba(234, 179, 8, 0.3)' }]}>
                <Text style={[styles.funnelStageTitle, { color: theme.text }]}>Orders Confirmed</Text>
                <Text style={[styles.funnelStageValue, { color: '#eab308' }]}>{confirmedOrders.toLocaleString()}</Text>
                {leadsCount > 0 && (
                  <Text style={[styles.conversionRate, { color: theme.textMuted }]}>
                    {Math.round((confirmedOrders / leadsCount) * 100)}% of leads
                  </Text>
                )}
              </View>

              {/* Stage 4: Delivered (Acquisition) */}
              <View style={[styles.funnelStage, { width: '60%', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.3)' }]}>
                <Text style={[styles.funnelStageTitle, { color: theme.text }]}>Orders Delivered</Text>
                <Text style={[styles.funnelStageValue, { color: '#10b981' }]}>{deliveredOrders.toLocaleString()}</Text>
                {confirmedOrders > 0 && (
                  <Text style={[styles.conversionRate, { color: theme.textMuted }]}>
                    {Math.round((deliveredOrders / confirmedOrders) * 100)}% of confirmed
                  </Text>
                )}
              </View>

              {/* Stage 5: Revenue */}
              <View style={[styles.funnelStage, { width: '50%', backgroundColor: 'rgba(139, 92, 246, 0.1)', borderColor: 'rgba(139, 92, 246, 0.3)', borderBottomLeftRadius: 16, borderBottomRightRadius: 16, borderBottomWidth: 1 }]}>
                <Text style={[styles.funnelStageTitle, { color: theme.text }]}>Total COD Revenue</Text>
                <Text style={[styles.funnelStageValue, { color: '#8b5cf6' }]}>₦{totalRevenue.toLocaleString()}</Text>
              </View>
            </View>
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
    marginBottom: 16,
  },
  metricBox: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  funnelContainer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  funnelStage: {
    borderWidth: 1,
    borderBottomWidth: 0,
    alignItems: 'center',
    paddingVertical: 14,
  },
  funnelStageTitle: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.8,
    marginBottom: 4,
  },
  funnelStageValue: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  conversionRate: {
    fontSize: 11,
    marginTop: 4,
    fontStyle: 'italic',
  }
});
