import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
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
        .limit(100);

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
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <GlassCard theme={theme} style={styles.cardContainer}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>📊 Customer Segments</Text>
        <Text style={[styles.cardDesc, { color: theme.textMuted }]}>
          Auto-grouped by RFM (Recency, Frequency, Monetary). Top 100 recent active customers.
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
                     
                     <View style={{ flexDirection: 'row', gap: 8 }}>
                       <TouchableOpacity 
                          style={[styles.actionBtn, { backgroundColor: '#10b98120' }]}
                          onPress={() => Linking.openURL(`whatsapp://send?phone=${formatPhoneWithCountryCode(c.phone)}&text=Hi ${c.first_name}, special offer for you!`)}
                       >
                         <Text style={{ color: '#10b981', fontSize: 12, fontWeight: '600' }}>WhatsApp</Text>
                       </TouchableOpacity>
                       <TouchableOpacity 
                          style={[styles.actionBtn, { backgroundColor: '#3b82f620' }]}
                          onPress={() => Linking.openURL(`tel:${c.phone}`)}
                       >
                         <Text style={{ color: '#3b82f6', fontSize: 12, fontWeight: '600' }}>Call</Text>
                       </TouchableOpacity>
                     </View>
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
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  }
});
