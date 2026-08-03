import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { LogoSpinner } from '../ui/LogoSpinner';
import { supabase } from '../../lib/supabase';
import { calculateRFMSegment, RFMSegment } from '../../lib/utils/rfm';
import { GlassCard } from '../ui/GlassCard';
import { ThemeColors } from '../../lib/theme';
import { formatPhoneWithCountryCode } from '../../lib/api/callCenter';

export function CustomerSegmentsScreen({ theme }: { theme: ThemeColors }) {
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<any[]>([]);
  const isDark = theme.mode !== 'light';

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('id, first_name, last_name, phone, ltv, total_orders, last_order_date')
        .order('ltv', { ascending: false })
        .limit(5);

      if (!error && data) {
        setCustomers(data);
      }
    } catch (err) {
      console.log('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const grouped = customers.reduce((acc, c) => {
    const rfm = calculateRFMSegment(c.last_order_date, c.total_orders, c.ltv);
    if (!acc[rfm.segment]) {
      acc[rfm.segment] = { customers: [], color: rfm.color, icon: rfm.icon };
    }
    acc[rfm.segment].customers.push(c);
    return acc;
  }, {} as Record<string, { customers: any[]; color: string; icon: string }>);

  // Define display order
  const displayOrder: RFMSegment[] = [
    'Champions',
    'Loyal Customers',
    'New Customers',
    'Needs Attention',
    'At Risk',
    'Hibernating',
    'Unsegmented'
  ];

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <LogoSpinner size={180} isDark={theme.mode !== 'light'} style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 300 }} />
      </View>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <GlassCard theme={theme} style={styles.cardContainer}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>📊 Top 5 Customers</Text>
        <Text style={[styles.cardDesc, { color: theme.textMuted }]}>
          Showing the top 5 customers with the highest lifetime purchasing power.
        </Text>

        {displayOrder.map((segment) => {
          const group = grouped[segment];
          if (!group || group.customers.length === 0) return null;

          return (
            <View key={segment} style={{ marginBottom: 20 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 6 }}>
                <Text style={{ fontSize: 18 }}>{group.icon}</Text>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: group.color }}>{segment}</Text>
                <View style={{ backgroundColor: `${group.color}20`, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 }}>
                  <Text style={{ color: group.color, fontSize: 12, fontWeight: 'bold' }}>{group.customers.length}</Text>
                </View>
              </View>

              {group.customers.map((c: any) => (
                <View
                  key={c.id}
                  style={[
                    styles.itemBox,
                    {
                      backgroundColor: theme.innerBoxBg,
                      borderColor: theme.innerBoxBorder,
                    },
                  ]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={1}>
                      {c.first_name} {c.last_name}
                    </Text>
                    <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: '600' }}>
                      ₦{(c.ltv || 0).toLocaleString()}
                    </Text>
                  </View>
                  
                  <View style={styles.rowBetween}>
                     <Text style={[styles.itemSub, { color: theme.textMuted }]}>
                       {c.total_orders || 0} orders
                     </Text>
                     

                  </View>
                </View>
              ))}
            </View>
          );
        })}
      </GlassCard>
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
  itemBox: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  itemSub: {
    fontSize: 12,
  }
});
