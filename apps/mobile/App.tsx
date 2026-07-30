import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, TextInput, ActivityIndicator, Alert } from 'react-native';
import { supabase } from './lib/supabase';

type Role = 'agent' | 'warehouse' | 'driver' | 'manager';

export default function App() {
  const [activeRole, setActiveRole] = useState<Role>('driver');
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
      console.log('Error fetching orders (using mock data instead):', err.message);
      // Fallback to mock data if supabase fails (e.g., placeholders)
      setOrders([
        { id: 'DEL-901', customers: { first_name: 'John', last_name: 'Doe' }, shipping_address: '14 Ikeja Way, Lagos', total_amount: 299000, status: 'IN_TRANSIT' },
        { id: 'DEL-902', customers: { first_name: 'Amina', last_name: 'Ali' }, shipping_address: '8 Wuse Zone 4, Abuja', total_amount: 89000, status: 'ASSIGNED' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const markAsDelivered = async (orderId: string) => {
    if (orderId.startsWith('DEL-')) {
       Alert.alert("Mock Data", "This is a mock order. Please connect real Supabase to update.");
       return;
    }
    
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'DELIVERED' })
        .eq('id', orderId);
        
      if (error) throw error;
      Alert.alert("Success", "Order marked as delivered!");
      fetchOrders(); // Refresh
    } catch (err: any) {
      Alert.alert("Error", err.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.brandTitle}>🦁 Mufasa Mobile</Text>
        <Text style={styles.subTitle}>Operational Staff Suite</Text>
      </View>

      {/* Role Switcher Tabs */}
      <View style={styles.roleBar}>
        {(['driver', 'agent', 'warehouse', 'manager'] as Role[]).map((role) => (
          <TouchableOpacity
            key={role}
            style={[styles.roleTab, activeRole === role && styles.roleTabActive]}
            onPress={() => setActiveRole(role)}
          >
            <Text style={[styles.roleTabText, activeRole === role && styles.roleTabTextActive]}>
              {role.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content}>
        {/* DRIVER ROLE VIEW */}
        {activeRole === 'driver' && (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>🚚 Delivery Dashboard</Text>
              <TouchableOpacity onPress={fetchOrders}>
                <View style={[styles.statusBadge, { backgroundColor: '#059669' }]}>
                  <Text style={{ color: '#fff', fontSize: 10, fontWeight: 'bold' }}>● ONLINE (REFRESH)</Text>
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
        )}

        {/* CALL CENTER AGENT VIEW */}
        {activeRole === 'agent' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📞 Call Center Follow-up Queue</Text>
            <Text style={styles.cardDesc}>Priority Leads Needing Confirmation</Text>

            {[
              { name: 'Jane Smith', phone: '+234 802 111 2222', time: '10m ago', item: 'Glass Watch' },
              { name: 'Kelechi Amadi', phone: '+234 803 333 4444', time: '1h ago', item: 'Leather Wallet' },
            ].map((lead, i) => (
              <View key={i} style={styles.itemBox}>
                <Text style={styles.itemTitle}>{lead.name}</Text>
                <Text style={styles.itemSub}>{lead.phone} • {lead.item}</Text>
                
                <View style={styles.rowBetween}>
                  <TouchableOpacity style={[styles.btnAction, { backgroundColor: '#22c55e' }]}>
                    <Text style={styles.btnText}>📞 Call Now</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.btnAction, { backgroundColor: '#25D366' }]}>
                    <Text style={styles.btnText}>💬 WhatsApp</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* WAREHOUSE STAFF VIEW */}
        {activeRole === 'warehouse' && (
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
        )}

        {/* MANAGER VIEW */}
        {activeRole === 'manager' && (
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
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090d16' },
  header: { padding: 20, paddingTop: 40 },
  brandTitle: { fontSize: 24, fontWeight: 'bold', color: '#ffffff' },
  subTitle: { fontSize: 13, color: '#94a3b8' },
  roleBar: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 12 },
  roleTab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8, backgroundColor: '#1e293b', marginHorizontal: 2 },
  roleTabActive: { backgroundColor: '#3b82f6' },
  roleTabText: { fontSize: 10, fontWeight: 'bold', color: '#94a3b8' },
  roleTabTextActive: { color: '#ffffff' },
  content: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: '#131c2e', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#1e293b' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#ffffff' },
  cardDesc: { fontSize: 12, color: '#64748b', marginBottom: 16 },
  itemBox: { backgroundColor: '#1e293b', borderRadius: 12, padding: 14, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemTitle: { fontSize: 16, fontWeight: 'bold', color: '#ffffff' },
  statusBadge: { fontSize: 10, fontWeight: 'bold', color: '#60a5fa', backgroundColor: '#1e3a8a', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, overflow: 'hidden' },
  itemSub: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  itemPrice: { fontSize: 14, fontWeight: 'bold', color: '#4ade80', marginTop: 4 },
  btnPrimary: { backgroundColor: '#3b82f6', borderRadius: 8, paddingVertical: 10, alignItems: 'center', marginTop: 10 },
  btnPrimaryText: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
  btnAction: { flex: 1, borderRadius: 8, paddingVertical: 8, alignItems: 'center', marginHorizontal: 4, marginTop: 10 },
  btnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
  input: { backgroundColor: '#0f172a', borderRadius: 8, padding: 10, color: '#ffffff', marginTop: 8 },
  kpiGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  kpiBox: { flex: 1, backgroundColor: '#1e293b', padding: 16, borderRadius: 12, marginHorizontal: 4, alignItems: 'center' },
  kpiVal: { fontSize: 20, fontWeight: 'bold', color: '#60a5fa' },
  kpiLbl: { fontSize: 10, color: '#94a3b8', marginTop: 4 },
});
