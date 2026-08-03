import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { supabase } from '../../lib/supabase';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LogoSpinner } from '../ui/LogoSpinner';
import { ThemeColors } from '../../lib/theme';
import { GlassCard } from '../ui/GlassCard';

interface Customer {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  state: string;
  address: string;
  created_at: string;
}

interface Props {
  theme: ThemeColors;
}

export function CustomerDatabaseScreen({ theme }: Props) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const isDark = theme.mode !== 'light';

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async (search = '') => {
    setLoading(true);
    try {
      let query = supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (search) {
        query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      setCustomers(data || []);
    } catch (error: any) {
      console.error('Error fetching customers:', error.message);
      Alert.alert('Error', 'Failed to fetch customers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchCustomers(searchQuery);
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <GlassCard theme={theme} style={styles.cardContainer}>
        <View style={styles.headerRow}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>👤 Customer Database</Text>
          <TouchableOpacity onPress={() => fetchCustomers(searchQuery)}>
            <View style={[styles.refreshBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.refreshText}>● REFRESH</Text>
            </View>
          </TouchableOpacity>
        </View>
        <Text style={[styles.cardDesc, { color: theme.textMuted }]}>
          Manage and view all registered customers across the platform.
        </Text>

        <View style={styles.searchContainer}>
          <TextInput
            style={[
              styles.searchInput,
              {
                backgroundColor: theme.inputBackground,
                color: theme.text,
                borderColor: theme.inputBorder,
              },
            ]}
            placeholder="Search by name, email, or phone..."
            placeholderTextColor={theme.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity 
            style={[styles.searchBtn, { backgroundColor: theme.primary }]}
            onPress={handleSearch}
          >
            <Text style={styles.searchBtnText}>🔍</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <LogoSpinner size={180} isDark={theme.mode !== 'light'} style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 300 }} />
        ) : customers.length === 0 ? (
          <Text style={{ color: theme.textMuted, textAlign: 'center', marginVertical: 40 }}>
            No customers found.
          </Text>
        ) : (
          customers.map((cust) => (
            <View
              key={cust.id}
              style={[
                styles.itemBox,
                {
                  backgroundColor: theme.innerBoxBg,
                  borderColor: theme.innerBoxBorder,
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.itemTitle, { color: theme.text }]}>
                  {cust.first_name} {cust.last_name}
                </Text>
                <Text style={[styles.itemSub, { color: theme.primary, fontWeight: 'bold' }]}>
                  {new Date(cust.created_at).toLocaleDateString()}
                </Text>
              </View>
              
              <View style={styles.detailsGrid}>
                {cust.email && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailIcon, { color: theme.textMuted }]}>✉️</Text>
                    <Text style={[styles.detailText, { color: theme.textMuted }]}>{cust.email}</Text>
                  </View>
                )}
                {cust.phone && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailIcon, { color: theme.textMuted }]}>📱</Text>
                    <Text style={[styles.detailText, { color: theme.textMuted }]}>{cust.phone}</Text>
                  </View>
                )}
                {(cust.state || cust.address) && (
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailIcon, { color: theme.textMuted }]}>📍</Text>
                    <Text style={[styles.detailText, { color: theme.textMuted }]}>
                      {cust.address ? cust.address + ', ' : ''}{cust.state}
                    </Text>
                  </View>
                )}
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
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    fontSize: 14,
  },
  searchBtn: {
    width: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBtnText: {
    fontSize: 18,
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
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  itemSub: {
    fontSize: 12,
    marginLeft: 8,
  },
  detailsGrid: {
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 12,
    marginRight: 6,
    width: 16,
    textAlign: 'center',
  },
  detailText: {
    fontSize: 13,
    flex: 1,
  },
});
