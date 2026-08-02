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
import { MobileSidebar } from './components/layout/MobileSidebar';
import { CallMenuCategory } from './lib/api/callCenter';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeItemId, setActiveItemId] = useState<string>('call_queue');
  const [activeCategoryId, setActiveCategoryId] = useState<string>('crm');
  const [callCenterCategory, setCallCenterCategory] = useState<CallMenuCategory>('NEW_QUEUE');

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeItemId === 'driver') {
      fetchDriverOrders();
    }
  }, [activeItemId]);

  const fetchDriverOrders = async () => {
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
      console.log('Error fetching driver orders:', err.message);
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
      fetchDriverOrders();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleSelectSidebarItem = (itemId: string, categoryId: string) => {
    setActiveItemId(itemId);
    setActiveCategoryId(categoryId);

    // Map CRM items directly to Call Center categories
    if (itemId === 'call_queue') {
      setCallCenterCategory('NEW_QUEUE');
    } else if (itemId === 'today_schedule') {
      setCallCenterCategory('TODAY_SCHEDULE');
    } else if (itemId === 'tomorrow_schedule') {
      setCallCenterCategory('TOMORROW_SCHEDULE');
    } else if (itemId === 'abandoned_orders') {
      setCallCenterCategory('ABANDONED_ORDERS');
    } else if (itemId === 'abandoned_carts') {
      setCallCenterCategory('ABANDONED_CARTS');
    } else if (itemId === 'orders') {
      setCallCenterCategory('ALL_HISTORY');
    }
  };

  // Determine current display title
  const getHeaderTitle = () => {
    switch (activeItemId) {
      case 'call_queue': return 'Call Center Queue';
      case 'today_schedule': return "Today's Scheduled";
      case 'tomorrow_schedule': return "Tomorrow's Scheduled";
      case 'abandoned_orders': return 'Abandoned Orders';
      case 'abandoned_carts': return 'Abandoned Carts';
      case 'segments': return 'Customer Segments (RFM)';
      case 'orders': return 'Order Management';
      case 'customers': return 'Customer Database';
      case 'driver': return 'Driver Deliveries';
      case 'remittances': return 'COD Remittances';
      case 'overdue': return 'Overdue Deliveries';
      case 'locations': return 'Regional Locations';
      case 'hub': return 'Regional Hub (Ops)';
      case 'warehouse': return 'Warehouse & Stock';
      case 'inventory': return 'Inventory Audit Trail';
      case 'products_catalog': return 'Products Catalog';
      case 'overview': return 'Executive Overview';
      case 'analytics': return 'Analytics & Reports';
      case 'funnels': return 'Ad ROAS & Funnels';
      case 'profile': return 'My Profile';
      case 'commissions': return 'Staff Commissions';
      case 'staff': return 'Staff & Role Access';
      case 'settings': return 'System Settings';
      case 'integrations': return 'WordPress & Funnels';
      default: return 'Mufasa Suite';
    }
  };

  const isCallCenterView = [
    'call_queue',
    'today_schedule',
    'tomorrow_schedule',
    'abandoned_orders',
    'abandoned_carts',
    'orders',
  ].includes(activeItemId);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Header with Hamburger Menu and Brand */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.menuToggleBtn}
          onPress={() => setSidebarOpen(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.menuToggleIcon}>☰</Text>
          <View style={styles.menuNotificationDot} />
        </TouchableOpacity>

        <View style={styles.headerTitleCenter}>
          <Text style={styles.headerMainTitle} numberOfLines={1}>
            {getHeaderTitle()}
          </Text>
          <Text style={styles.headerCategorySubtitle}>
            {activeCategoryId.toUpperCase()} • MUFASA LAB
          </Text>
        </View>

        <TouchableOpacity
          style={styles.avatarButton}
          onPress={() => setSidebarOpen(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.avatarText}>🦁</Text>
        </TouchableOpacity>
      </View>

      {/* Sidebar Drawer Component */}
      <MobileSidebar
        visible={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeItemId={activeItemId}
        onSelectItem={handleSelectSidebarItem}
        profileName="Super Admin"
        designation="SUPER_ADMIN"
      />

      {/* Main Workspace Content */}
      <View style={styles.content}>
        {/* CALL CENTER & SALES VIEWS */}
        {isCallCenterView && (
          <CallCenterScreen
            category={callCenterCategory}
            onCategoryChange={(newCat) => {
              setCallCenterCategory(newCat);
              if (newCat === 'NEW_QUEUE') setActiveItemId('call_queue');
              if (newCat === 'TODAY_SCHEDULE') setActiveItemId('today_schedule');
              if (newCat === 'TOMORROW_SCHEDULE') setActiveItemId('tomorrow_schedule');
              if (newCat === 'ABANDONED_ORDERS') setActiveItemId('abandoned_orders');
              if (newCat === 'ABANDONED_CARTS') setActiveItemId('abandoned_carts');
              if (newCat === 'ALL_HISTORY') setActiveItemId('orders');
            }}
          />
        )}

        {/* DRIVER / DELIVERIES VIEW */}
        {activeItemId === 'driver' && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>🚚 Driver Deliveries</Text>
                <TouchableOpacity onPress={fetchDriverOrders}>
                  <View style={[styles.statusBadge, { backgroundColor: '#059669' }]}>
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: 'bold' }}>● REFRESH</Text>
                  </View>
                </TouchableOpacity>
              </View>
              <Text style={styles.cardDesc}>Deliveries assigned to you. Real-time sync with fulfillment hub.</Text>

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
                  </View>
                ))
              )}
            </View>
          </ScrollView>
        )}

        {/* WAREHOUSE VIEW */}
        {activeItemId === 'warehouse' && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>🏬 Warehouse & Stock Management</Text>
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

        {/* OVERVIEW / ANALYTICS VIEW */}
        {(activeItemId === 'overview' || activeItemId === 'analytics' || activeItemId === 'funnels') && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📊 Executive Performance Overview</Text>
              <Text style={styles.cardDesc}>Live telemetry from ad funnels and fulfillment</Text>
              <View style={styles.kpiGrid}>
                <View style={styles.kpiBox}>
                  <Text style={styles.kpiVal}>₦14.2M</Text>
                  <Text style={styles.kpiLbl}>Monthly Revenue</Text>
                </View>
                <View style={styles.kpiBox}>
                  <Text style={styles.kpiVal}>97.8%</Text>
                  <Text style={styles.kpiLbl}>Delivery SLA</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        )}

        {/* PRODUCTS CATALOG VIEW */}
        {activeItemId === 'products_catalog' && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>🛍️ Products Catalog</Text>
              <Text style={styles.cardDesc}>Manage active commercial catalog items and prices</Text>
              <View style={styles.itemBox}>
                <Text style={styles.itemTitle}>Luxury Chrono Watch</Text>
                <Text style={styles.itemSub}>SKU: WATCH-001 • In Stock: 42 units</Text>
                <Text style={styles.itemPrice}>₦35,000</Text>
              </View>
            </View>
          </ScrollView>
        )}

        {/* SYSTEM / STAFF VIEW */}
        {(activeItemId === 'staff' || activeItemId === 'settings' || activeItemId === 'profile' || activeItemId === 'commissions' || activeItemId === 'integrations') && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>🛡️ System & Access Administration</Text>
              <Text style={styles.cardDesc}>Role-based permissions and staff commission tracking</Text>
              <View style={styles.itemBox}>
                <Text style={styles.itemTitle}>Super Admin Access</Text>
                <Text style={styles.itemSub}>Full system privilege over all regional hubs and call queues.</Text>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 45,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: '#090d16',
  },
  menuToggleBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  menuToggleIcon: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  menuNotificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#a855f7',
  },
  headerTitleCenter: {
    flex: 1,
    paddingHorizontal: 12,
  },
  headerMainTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
  },
  headerCategorySubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#a855f7',
    letterSpacing: 0.8,
    marginTop: 1,
  },
  avatarButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  avatarText: {
    fontSize: 18,
  },
  content: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
  },
  card: {
    backgroundColor: 'rgba(19, 28, 46, 0.8)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardTitle: {
    fontSize: 17,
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
