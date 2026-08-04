import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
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
  Animated,
  Easing,
} from 'react-native';
import { supabase } from './lib/supabase';
import { CallCenterScreen } from './components/call-center/CallCenterScreen';
import { MobileHeader } from './components/layout/MobileHeader';
import { MobileSidebar } from './components/layout/MobileSidebar';
import { VeraBackground } from './components/layout/VeraBackground';
import { GlassCard } from './components/ui/GlassCard';
import { CallMenuCategory } from './lib/api/callCenter';
import { ThemeMode, darkTheme, lightTheme } from './lib/theme';
import { NotificationManager } from './components/notifications/NotificationManager';
import { NotificationsModal, AlertMessage } from './components/notifications/NotificationsModal';
import { Audio } from 'expo-av';
import { LogoSpinner } from './components/ui/LogoSpinner';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { AuthScreen } from './components/auth/AuthScreen';
import { PinScreen } from './components/auth/PinScreen';
import { CustomerSegmentsScreen } from './components/call-center/CustomerSegmentsScreen';
import { CustomerDatabaseScreen } from './components/call-center/CustomerDatabaseScreen';
import { StaffCommissionsScreen } from './components/admin/StaffCommissionsScreen';
import { OverviewScreen } from './components/dashboard/OverviewScreen';
import { AnalyticsScreen } from './components/dashboard/AnalyticsScreen';
import { FunnelsScreen } from './components/dashboard/FunnelsScreen';

function MainApp() {
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeItemId, setActiveItemId] = useState<string>('call_queue');
  const [activeCategoryId, setActiveCategoryId] = useState<string>('crm');
  const [callCenterCategory, setCallCenterCategory] = useState<CallMenuCategory>('NEW_QUEUE');

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [alerts, setAlerts] = useState<AlertMessage[]>([]);
  const [isAlertsModalVisible, setIsAlertsModalVisible] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(0);

  const { isAuthenticated, isPinLocked, callRep, lockSession, logout } = useAuth();

  const theme = themeMode === 'dark' ? darkTheme : lightTheme;
  const isDark = themeMode === 'dark';

  const toggleTheme = async () => {
    const newTheme = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(newTheme);
    try {
      await AsyncStorage.setItem('app_theme', newTheme);
    } catch (err) {
      console.warn('Failed to save theme:', err);
    }
  };

  useEffect(() => {
    // Load persisted theme and navigation on mount
    const loadPersistedData = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('app_theme');
        if (savedTheme === 'dark' || savedTheme === 'light') {
          setThemeMode(savedTheme);
        }

        const savedItemId = await AsyncStorage.getItem('active_item_id');
        const savedCategoryId = await AsyncStorage.getItem('active_category_id');
        if (savedItemId && savedCategoryId) {
          handleSelectSidebarItem(savedItemId, savedCategoryId, true);
        }
      } catch (err) {
        console.warn('Failed to load persisted data:', err);
      }
    };
    loadPersistedData();
  }, []);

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

  const handleSelectSidebarItem = (itemId: string, categoryId: string, skipSave = false) => {
    setActiveItemId(itemId);
    setActiveCategoryId(categoryId);

    if (!skipSave) {
      AsyncStorage.setItem('active_item_id', itemId).catch(console.warn);
      AsyncStorage.setItem('active_category_id', categoryId).catch(console.warn);
    }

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
      case 'overview': return callRep?.isSuperAdmin ? 'Executive Overview' : 'Performance Overview';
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

  // Authentication Routing
  if (!isAuthenticated) {
    return <AuthScreen themeMode={themeMode} onToggleTheme={toggleTheme} />;
  }

  if (isPinLocked) {
    return <PinScreen themeMode={themeMode} />;
  }

  return (
    <VeraBackground theme={theme}>
      <SafeAreaView style={styles.container}>
        <NotificationManager
          activeRepId={callRep?.id}
          onNewAlert={(title, message) => {
            const newAlert = { id: Math.random().toString(), title, message, time: new Date() };
            setAlerts(prev => [newAlert, ...prev]);
            setUnreadAlerts(prev => prev + 1);
          }}
        />
        <StatusBar style={isDark ? 'light' : 'dark'} />

        {/* Web-aligned Mobile Header */}
        <MobileHeader
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          isSidebarOpen={sidebarOpen}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNotificationPress={() => {
            setIsAlertsModalVisible(true);
            setUnreadAlerts(0);
          }}
          unreadCount={unreadAlerts}
          pageTitle={getHeaderTitle()}
        />

        <NotificationsModal
          visible={isAlertsModalVisible}
          onClose={() => setIsAlertsModalVisible(false)}
          alerts={alerts}
          theme={theme}
          onAlertClick={(alert) => {
            setIsAlertsModalVisible(false);
            handleSelectSidebarItem('call_queue', 'crm');
          }}
          onClearAll={() => setAlerts([])}
          onTestSound={async () => {
            try {
              const { sound } = await Audio.Sound.createAsync(
                require('./assets/notification.wav')
              );
              await sound.setVolumeAsync(1.0);
              await sound.playAsync();
            } catch (e) {
              console.error('Failed to test sound', e);
            }
          }}
        />

        {/* Sidebar Drawer Component */}
        <MobileSidebar
          visible={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeItemId={activeItemId}
          onSelectItem={handleSelectSidebarItem}
          theme={theme}
          profileName={callRep?.name || 'Call Rep'}
          designation={callRep?.isSuperAdmin ? 'SUPER_ADMIN' : 'CALL_CENTER_AGENT'}
          onLock={callRep?.quick_pin ? lockSession : undefined}
          onLogout={logout}
        />

        {/* Main Workspace Content */}
        <View style={styles.content}>
          {/* CALL CENTER & SALES VIEWS */}
          {isCallCenterView && (
            <CallCenterScreen
              category={callCenterCategory}
              theme={theme}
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

          {/* CUSTOMER SEGMENTS VIEW */}
          {activeItemId === 'segments' && (
            <CustomerSegmentsScreen theme={theme} />
          )}

          {/* CUSTOMER DATABASE VIEW */}
          {activeItemId === 'customers' && (
            <CustomerDatabaseScreen theme={theme} />
          )}

          {/* DRIVER / DELIVERIES VIEW */}
          {activeItemId === 'driver' && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <GlassCard theme={theme} style={styles.cardContainer}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.cardTitle, { color: theme.text }]}>🚚 Driver Deliveries</Text>
                  <TouchableOpacity onPress={fetchDriverOrders}>
                    <View style={[styles.statusBadge, { backgroundColor: '#059669' }]}>
                      <Text style={{ color: '#fff', fontSize: 10, fontWeight: 'bold' }}>● REFRESH</Text>
                    </View>
                  </TouchableOpacity>
                </View>
                <Text style={[styles.cardDesc, { color: theme.textMuted }]}>
                  Deliveries assigned to you. Real-time sync with fulfillment hub.
                </Text>

                {loading ? (
                  <LogoSpinner size={180} isDark={isDark} style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 300 }} />
                ) : orders.length === 0 ? (
                  <Text style={{ color: theme.textMuted, textAlign: 'center', marginVertical: 20 }}>
                    No active deliveries found.
                  </Text>
                ) : (
                  orders.map((del) => (
                    <View
                      key={del.id}
                      style={[
                        styles.itemBox,
                        {
                          backgroundColor: theme.innerBoxBg,
                          borderColor: theme.innerBoxBorder,
                        },
                      ]}
                    >
                      <View style={styles.rowBetween}>
                        <View style={{ flex: 1, paddingRight: 8 }}>
                          <Text style={[styles.itemTitle, { color: theme.text }]}>
                            {del.customers?.first_name} {del.customers?.last_name}
                          </Text>
                          <Text style={[styles.itemSub, { color: theme.textMuted }]}>
                            {del.shipping_address || 'No address provided'}
                          </Text>
                        </View>
                        <Text style={styles.statusBadge}>{del.status}</Text>
                      </View>

                      <Text style={styles.itemPrice}>
                        Collect: ₦{(del.total_amount || 0).toLocaleString()}
                      </Text>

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
              </GlassCard>
            </ScrollView>
          )}

          {/* WAREHOUSE VIEW */}
          {activeItemId === 'warehouse' && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <GlassCard theme={theme} style={styles.cardContainer}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>🏬 Warehouse & Stock Management</Text>
                <Text style={[styles.cardDesc, { color: theme.textMuted }]}>Quick Stock Count & Transfer Receiving</Text>

                <View
                  style={[
                    styles.itemBox,
                    {
                      backgroundColor: theme.innerBoxBg,
                      borderColor: theme.innerBoxBorder,
                    },
                  ]}
                >
                  <Text style={[styles.itemTitle, { color: theme.text }]}>Scan SKU / Barcode</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.inputBackground,
                        color: theme.text,
                        borderColor: theme.inputBorder,
                      },
                    ]}
                    placeholder="e.g. MUF-GLS-001"
                    placeholderTextColor={theme.textMuted}
                  />

                  <TouchableOpacity style={[styles.btnPrimary, { backgroundColor: theme.primary }]}>
                    <Text style={styles.btnPrimaryText}>📷 Open Camera Scanner</Text>
                  </TouchableOpacity>
                </View>
              </GlassCard>
            </ScrollView>
          )}

          {/* OVERVIEW VIEW */}
          {activeItemId === 'overview' && (
            <OverviewScreen theme={theme} callRep={callRep} />
          )}

          {/* ANALYTICS & REPORTS VIEW */}
          {activeItemId === 'analytics' && (
            <AnalyticsScreen theme={theme} callRep={callRep} />
          )}

          {/* FUNNELS VIEW */}
          {activeItemId === 'funnels' && (
            <FunnelsScreen theme={theme} />
          )}

          {/* PRODUCTS CATALOG VIEW */}
          {activeItemId === 'products_catalog' && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <GlassCard theme={theme} style={styles.cardContainer}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>🛍️ Products Catalog</Text>
                <Text style={[styles.cardDesc, { color: theme.textMuted }]}>Manage active commercial catalog items and prices</Text>
                <View
                  style={[
                    styles.itemBox,
                    {
                      backgroundColor: theme.innerBoxBg,
                      borderColor: theme.innerBoxBorder,
                    },
                  ]}
                >
                  <Text style={[styles.itemTitle, { color: theme.text }]}>Luxury Chrono Watch</Text>
                  <Text style={[styles.itemSub, { color: theme.textMuted }]}>SKU: WATCH-001 • In Stock: 42 units</Text>
                  <Text style={styles.itemPrice}>₦35,000</Text>
                </View>
              </GlassCard>
            </ScrollView>
          )}

          {/* STAFF COMMISSIONS VIEW */}
          {activeItemId === 'commissions' && (
            <StaffCommissionsScreen theme={theme} />
          )}

          {/* SYSTEM / STAFF VIEW */}
          {(activeItemId === 'staff' || activeItemId === 'settings' || activeItemId === 'profile' || activeItemId === 'integrations') && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <GlassCard theme={theme} style={styles.cardContainer}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>🛡️ System & Access Administration</Text>
                <Text style={[styles.cardDesc, { color: theme.textMuted }]}>Role-based permissions and staff commission tracking</Text>
                <View
                  style={[
                    styles.itemBox,
                    {
                      backgroundColor: theme.innerBoxBg,
                      borderColor: theme.innerBoxBorder,
                    },
                  ]}
                >
                  <Text style={[styles.itemTitle, { color: theme.text }]}>Super Admin Access</Text>
                  <Text style={[styles.itemSub, { color: theme.textMuted }]}>Full system privilege over all regional hubs and call queues.</Text>
                </View>
              </GlassCard>
            </ScrollView>
          )}
        </View>
      </SafeAreaView>
    </VeraBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
  },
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
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: 'bold',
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
    marginTop: 4,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4ade80',
    marginTop: 6,
  },
  btnPrimary: {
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
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
  },
  kpiGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  kpiBox: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    marginHorizontal: 4,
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

export default function App() {
  const [appReady, setAppReady] = useState(false);

  return (
    <AuthProvider>
      <View style={{ flex: 1 }}>
        <MainApp />
        {!appReady && <StartupLoader onFinish={() => setAppReady(true)} />}
      </View>
    </AuthProvider>
  );
}

const StartupLoader = ({ onFinish }: { onFinish: () => void }) => {
  const scale = React.useRef(new Animated.Value(1)).current;
  const opacity = React.useRef(new Animated.Value(1)).current;
  const glowOpacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    // Heartbeat and Background Glow animation
    const heartbeat = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.15,
            duration: 350,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 350,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.delay(500)
        ]),
        Animated.sequence([
          Animated.timing(glowOpacity, {
            toValue: 1,
            duration: 350,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.4,
            duration: 350,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.delay(500)
        ])
      ])
    );

    heartbeat.start();

    // After 2.5 seconds, fade out and unmount
    const timer = setTimeout(() => {
      heartbeat.stop();
      Animated.timing(opacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => {
        onFinish();
      });
    }, 2500);

    return () => {
      clearTimeout(timer);
      heartbeat.stop();
    };
  }, []);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center', zIndex: 9999, opacity }]}>
      <Animated.Image
        source={require('./assets/logo_white.png')}
        style={{ width: 420, height: 420, transform: [{ scale }] }}
        resizeMode="contain"
      />
    </Animated.View>
  );
};
