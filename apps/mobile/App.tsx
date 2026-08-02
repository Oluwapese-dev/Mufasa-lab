import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { supabase } from './lib/supabase';
import { CallCenterScreen } from './components/call-center/CallCenterScreen';

type Role = 'agent' | 'driver' | 'warehouse' | 'manager';

export default function App() {
  const [activeRole, setActiveRole] = useState<Role>('agent');
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeRole === 'driver') {
      fetchOrders();
    }
  }, [activeRole]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('id, total_amount, status, shipping_address, customers(first_name, last_name)')
        .in('status', ['IN_TRANSIT', 'ASSIGNED', 'NEW', 'CONFIRMED'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (err: any) {
      console.log('Error fetching driver orders (using fallback):', err.message);
      setOrders([
        { id: 'DEL-901', customers: { first_name: 'John', last_name: 'Doe' }, shipping_address: '14 Ikeja Way, Lagos', total_amount: 299000, status: 'IN_TRANSIT' },
        { id: 'DEL-902', customers: { first_name: 'Amina', last_name: 'Ali' }, shipping_address: '8 Wuse Zone 4, Abuja', total_amount: 89000, status: 'ASSIGNED' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const markAsDelivered = async (orderId: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'DELIVERED' })
        .eq('id', orderId);

      if (error) throw error;
      Alert.alert('Success', 'Order marked as delivered!');
      fetchOrders();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Brand Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brandTitle}>🦁 Mufasa Mobile</Text>
          <Text style={styles.subTitle}>Operational Staff Suite</Text>
        </View>
        <View style={styles.liveIndicator}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      {/* Role Switcher Tabs */}
      <View style={styles.roleBar}>
        {(['agent', 'driver', 'warehouse', 'manager'] as Role[]).map((role) => (
          <TouchableOpacity
            key={role}
            style={[styles.roleTab, activeRole === role && styles.roleTabActive]}
            onPress={() => setActiveRole(role)}
            activeOpacity={0.8}
          >
            <Text style={[styles.roleTabText, activeRole === role && styles.roleTabTextActive]}>
              {role === 'agent' ? '📞 CALL REP' : role === 'driver' ? '🚚 DRIVER' : role === 'warehouse' ? '📦 WAREHOUSE' : '📊 OPS'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Main Content Area */}
      <View style={styles.content}>
        {/* CALL CENTER AGENT / CALL REP WORKSPACE */}
        {activeRole === 'agent' && <CallCenterScreen />}

        {/* DRIVER ROLE VIEW */}
        {activeRole === 'driver' && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>🚚 Delivery Dashboard</Text>
                <TouchableOpacity onPress={fetchOrders}>
                  <View style={[styles.statusBadge, { backgroundColor: '#059669' }]}>
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: 'bold' }}>● REFRESH</Text>
                  </View>
                </TouchableOpacity>
              </View>
              <Text style={styles.cardDesc}>Deliveries assigned to you. Updates will sync automatically.</Text>

              {loading ? (
                <ActivityIndicator size="large" color="#3b82f6" style={{ marginVertical: 20 }} />
              ) : orders.length === 0 ? (
                <Text style={{ color: '#64748b', textAlign: 'center', marginVertical: 20 }}>No active deliveries found.</Text>
              ) : (
                orders.map((del) => (
                  <View key={del.id} style={styles.itemBox}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.itemTitle}>{del.customers?.first_name} {del.customers?.last_name}</Text>
                      <Text style={styles.statusBadge}>{del.status}</Text>
                    </View>
                    <Text style={styles.itemSub}>{del.shipping_address || 'No address provided'}</Text>
                    <Text style={styles.itemPrice}>Collect: ₦{(del.total_amount || 0).toLocaleString()}</Text>

                    <View style={styles.rowBetween}>
                      <TouchableOpacity
                        style={[styles.btnAction, { backgroundColor: '#3b82f6' }]}
                        onPress={() => markAsDelivered(del.id)}
                      >
                        <Text style={styles.btnText}>Mark Delivered</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.btnAction, { backgroundColor: '#ef4444' }]}>
                        <Text style={styles.btnText}>Report Issue</Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.btnPrimary}>
                      <Text style={styles.btnPrimaryText}>📸 Capture Proof of Delivery</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          </ScrollView>
        )}

        {/* WAREHOUSE STAFF VIEW */}
        {activeRole === 'warehouse' && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📦 Warehouse Stock Management</Text>
              <Text style={styles.cardDesc}>Quick Stock Count & Transfer Receiving</Text>

              <View style={styles.itemBox}>
                <Text style={styles.itemTitle}>Scan SKU / Barcode</Text>
                <TextInput style={styles.input} placeholder="e.g. MUF-GLS-001" placeholderTextColor="#64748b" />

                <TouchableOpacity style={styles.btnPrimary}>
                  <Text style={styles.btnPrimaryText}>📷 Open Camera Scanner</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        )}

        {/* MANAGER VIEW */}
        {activeRole === 'manager' && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📊 Executive KPI Summary</Text>
              <View style={styles.kpiGrid}>
                <View style={styles.kpiBox}>
                  <Text style={styles.kpiVal}>₦12.4M</Text>
                  <Text style={styles.kpiLbl}>Monthly Revenue</Text>
                </View>
                <View style={styles.kpiBox}>
                  <Text style={styles.kpiVal}>96.4%</Text>
                  <Text style={styles.kpiLbl}>Delivery SLA</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090d16',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 45,
    paddingBottom: 12,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  subTitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 1,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
  },
  liveText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#34d399',
    letterSpacing: 0.5,
  },
  roleBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  roleTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    marginHorizontal: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  roleTabActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#a855f7',
  },
  roleTabText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94a3b8',
  },
  roleTabTextActive: {
    color: '#ffffff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  card: {
    backgroundColor: 'rgba(19, 28, 46, 0.8)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  cardDesc: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 16,
    marginTop: 2,
  },
  itemBox: {
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#60a5fa',
    backgroundColor: '#1e3a8a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  itemSub: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4ade80',
    marginTop: 6,
  },
  btnPrimary: {
    backgroundColor: '#3b82f6',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  btnPrimaryText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  btnAction: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    marginHorizontal: 4,
    marginTop: 10,
  },
  btnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  input: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 12,
    color: '#ffffff',
    marginTop: 8,
  },
  kpiGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  kpiBox: {
    flex: 1,
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    padding: 16,
    borderRadius: 14,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  kpiVal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#60a5fa',
  },
  kpiLbl: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 4,
  },
});
