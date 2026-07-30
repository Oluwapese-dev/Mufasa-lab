import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, TextInput } from 'react-native';

type Role = 'agent' | 'warehouse' | 'driver' | 'manager';

export default function App() {
  const [activeRole, setActiveRole] = useState<Role>('driver');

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
              <View style={[styles.statusBadge, { backgroundColor: '#059669' }]}>
                <Text style={{ color: '#fff', fontSize: 10, fontWeight: 'bold' }}>● ONLINE</Text>
              </View>
            </View>
            <Text style={styles.cardDesc}>3 Deliveries Assigned Today. Updates will sync automatically.</Text>

            {[
              { id: 'DEL-901', customer: 'John Doe', address: '14 Ikeja Way, Lagos', amount: '$299.00', status: 'In Transit' },
              { id: 'DEL-902', customer: 'Amina Ali', address: '8 Wuse Zone 4, Abuja', amount: '$89.00', status: 'Pending' },
            ].map((del) => (
              <View key={del.id} style={styles.itemBox}>
                <View style={styles.rowBetween}>
                  <Text style={styles.itemTitle}>{del.customer}</Text>
                  <Text style={styles.statusBadge}>{del.status}</Text>
                </View>
                <Text style={styles.itemSub}>{del.address}</Text>
                <Text style={styles.itemPrice}>Collect: {del.amount}</Text>

                <View style={styles.rowBetween}>
                  <TouchableOpacity style={[styles.btnAction, { backgroundColor: '#3b82f6' }]}>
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
            ))}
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
                <Text style={styles.kpiVal}>$124.8K</Text>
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
  content: { padding: 16 },
  card: { backgroundColor: '#131c2e', borderRadius: 16, padding: 16, borderSize: 1, borderColor: '#1e293b' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#ffffff' },
  cardDesc: { fontSize: 12, color: '#64748b', marginBottom: 16 },
  itemBox: { backgroundColor: '#1e293b', borderRadius: 12, padding: 14, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemTitle: { fontSize: 16, fontWeight: 'bold', color: '#ffffff' },
  statusBadge: { fontSize: 10, fontWeight: 'bold', color: '#60a5fa', backgroundColor: '#1e3a8a', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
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
