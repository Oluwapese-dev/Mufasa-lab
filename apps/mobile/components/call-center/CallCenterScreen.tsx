import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {
  CallLeadOrder,
  AbandonedCart,
  CallMenuCategory,
  fetchCallCenterCategoryData,
  fetchCallCenterMenuCounts,
  confirmOrderMobile,
  scheduleOrderMobile,
  markOrderCancelledMobile,
  recoverAbandonedCartMobile,
} from '../../lib/api/callCenter';
import { OrderLeadCard } from './OrderLeadCard';
import { AbandonedCartCard } from './AbandonedCartCard';
import { ScriptsModal } from './ScriptsModal';
import { GlassModal } from '../ui/GlassModal';

interface CallCenterScreenProps {
  category?: CallMenuCategory;
  onCategoryChange?: (category: CallMenuCategory) => void;
}

export function CallCenterScreen({ category, onCategoryChange }: CallCenterScreenProps) {
  const [activeCategory, setActiveCategory] = useState<CallMenuCategory>(category || 'NEW_QUEUE');

  useEffect(() => {
    if (category && category !== activeCategory) {
      setActiveCategory(category);
    }
  }, [category]);

  const handleSelectCategory = (cat: CallMenuCategory) => {
    setActiveCategory(cat);
    if (onCategoryChange) {
      onCategoryChange(cat);
    }
  };
  const [orders, setOrders] = useState<CallLeadOrder[]>([]);
  const [carts, setCarts] = useState<AbandonedCart[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [menuCounts, setMenuCounts] = useState({
    newQueue: 0,
    todaySchedule: 0,
    tomorrowSchedule: 0,
    abandonedOrders: 0,
    abandonedCarts: 0,
  });

  // Modal States
  const [selectedOrder, setSelectedOrder] = useState<CallLeadOrder | null>(null);
  const [scriptsModalVisible, setScriptsModalVisible] = useState(false);

  // Confirm Modal
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [confirming, setConfirming] = useState(false);

  // Schedule Modal
  const [scheduleModalVisible, setScheduleModalVisible] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleComment, setScheduleComment] = useState('');
  const [scheduling, setScheduling] = useState(false);

  // Cancel Modal
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancelReason, setCancelReason] = useState('Customer changed mind');
  const [cancelling, setCancelling] = useState(false);

  // Cart recovery state
  const [recoveringCartId, setRecoveringCartId] = useState<string | null>(null);

  // Feedback Notification Banner
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [catData, counts] = await Promise.all([
        fetchCallCenterCategoryData(activeCategory),
        fetchCallCenterMenuCounts(),
      ]);

      if (catData.type === 'CARTS') {
        setCarts(catData.items as AbandonedCart[]);
        setOrders([]);
      } else {
        setOrders(catData.items as CallLeadOrder[]);
        setCarts([]);
      }
      setMenuCounts(counts);
    } catch (err: any) {
      console.log('Error loading call center data:', err.message);
      // Fallback preview data
      if (activeCategory === 'ABANDONED_CARTS') {
        setCarts([
          {
            id: 'cart-1',
            first_name: 'Grace',
            last_name: 'Okafor',
            phone: '08123456789',
            state: 'Enugu',
            address: '12 Ogui Road, Enugu',
            quantity: 1,
            total_amount: 28000,
            products: { name: 'Smart Wireless Earbuds Pro' },
          },
        ]);
      } else if (orders.length === 0) {
        setOrders([
          {
            id: 'ORD-881',
            status: 'NEW',
            total_amount: 35000,
            shipping_address: 'Plot 14 Admiralty Way, Lekki Phase 1, Lagos',
            customers: { first_name: 'Babajide', last_name: 'Sanwo', phone: '08023334455' },
            order_items: [{ product_name: 'Luxury Chrono Watch (Gold Edition)', quantity: 1, price: 35000 }],
          },
          {
            id: 'ORD-882',
            status: 'NEW',
            total_amount: 54000,
            shipping_address: 'House 5, 2nd Avenue, Gwarinpa, Abuja FCT',
            customers: { first_name: 'Fatima', last_name: 'Usman', phone: '08139998877' },
            order_items: [{ product_name: 'Leather Executive Bag', quantity: 2, price: 27000 }],
          },
        ]);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeCategory]);

  useEffect(() => {
    setLoading(true);
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setFeedback({ message, type });
    setTimeout(() => {
      setFeedback(null);
    }, 4000);
  };

  // Handlers
  const handleOpenConfirm = (order: CallLeadOrder) => {
    setSelectedOrder(order);
    setConfirmModalVisible(true);
  };

  const executeConfirm = async () => {
    if (!selectedOrder) return;
    setConfirming(true);
    try {
      const result = await confirmOrderMobile(selectedOrder.id);
      setConfirmModalVisible(false);
      const hubMsg = result.hubAssigned && result.hubName ? `Assigned to: ${result.hubName}` : 'No hub matched';
      showNotification(`Order confirmed! ${hubMsg}`, 'success');
      loadData();
    } catch (err: any) {
      showNotification(err.message || 'Failed to confirm order', 'error');
    } finally {
      setConfirming(false);
    }
  };

  const handleOpenSchedule = (order: CallLeadOrder) => {
    setSelectedOrder(order);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setScheduleDate(tomorrow.toISOString().split('T')[0]);
    setScheduleComment('Customer requested callback tomorrow');
    setScheduleModalVisible(true);
  };

  const executeSchedule = async () => {
    if (!selectedOrder) return;
    setScheduling(true);
    try {
      await scheduleOrderMobile(selectedOrder.id, scheduleDate, scheduleComment);
      setScheduleModalVisible(false);
      showNotification(`Callback scheduled for ${scheduleDate}`, 'success');
      loadData();
    } catch (err: any) {
      showNotification(err.message || 'Failed to schedule', 'error');
    } finally {
      setScheduling(false);
    }
  };

  const handleOpenCancel = (order: CallLeadOrder) => {
    setSelectedOrder(order);
    setCancelReason('Customer changed mind');
    setCancelModalVisible(true);
  };

  const executeCancel = async () => {
    if (!selectedOrder) return;
    setCancelling(true);
    try {
      await markOrderCancelledMobile(selectedOrder.id, cancelReason);
      setCancelModalVisible(false);
      showNotification('Order marked as cancelled', 'success');
      loadData();
    } catch (err: any) {
      showNotification(err.message || 'Failed to cancel', 'error');
    } finally {
      setCancelling(false);
    }
  };

  const handleRecoverCart = async (cart: AbandonedCart) => {
    setRecoveringCartId(cart.id);
    try {
      await recoverAbandonedCartMobile(cart);
      showNotification('Cart converted into a live order!', 'success');
      loadData();
    } catch (err: any) {
      showNotification(err.message || 'Failed to recover cart', 'error');
    } finally {
      setRecoveringCartId(null);
    }
  };

  const handleOpenScripts = (order: CallLeadOrder) => {
    setSelectedOrder(order);
    setScriptsModalVisible(true);
  };

  // Filtered lists based on search
  const q = searchQuery.toLowerCase();
  const filteredOrders = orders.filter((o) => {
    const cust = o.customers || {};
    const name = `${cust.first_name || ''} ${cust.last_name || ''}`.toLowerCase();
    const phone = (cust.phone || '').toLowerCase();
    const id = o.id.toLowerCase();
    return name.includes(q) || phone.includes(q) || id.includes(q);
  });

  const filteredCarts = carts.filter((c) => {
    const name = `${c.first_name || ''} ${c.last_name || ''}`.toLowerCase();
    const phone = (c.phone || '').toLowerCase();
    const item = (c.products?.name || '').toLowerCase();
    return name.includes(q) || phone.includes(q) || item.includes(q);
  });

  const menuButtons = [
    { key: 'NEW_QUEUE' as const, label: '📞 Call Queue', count: menuCounts.newQueue, color: '#60a5fa' },
    { key: 'TODAY_SCHEDULE' as const, label: "📅 Today's Scheduled", count: menuCounts.todaySchedule, color: '#38bdf8' },
    { key: 'TOMORROW_SCHEDULE' as const, label: "🗓️ Tomorrow's Scheduled", count: menuCounts.tomorrowSchedule, color: '#facc15' },
    { key: 'ABANDONED_ORDERS' as const, label: '⚠️ Abandoned Orders', count: menuCounts.abandonedOrders, color: '#f87171' },
    { key: 'ABANDONED_CARTS' as const, label: '🛒 Abandoned Carts', count: menuCounts.abandonedCarts, color: '#fb923c' },
    { key: 'ALL_HISTORY' as const, label: '📜 All Leads', count: null, color: '#c084fc' },
  ];

  const cancelReasonOptions = [
    'Customer changed mind',
    'Price too high / Found cheaper',
    'Fake lead / Invalid number',
    'Unreachable after 3+ attempts',
    'Outside delivery coverage area',
    'Duplicate order entry',
  ];

  return (
    <View style={styles.container}>
      {/* Category Menu Tabs (Horizontal Scroll) */}
      <View style={styles.menuScrollWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.menuScrollContainer}
        >
          {menuButtons.map((btn) => {
            const isActive = activeCategory === btn.key;
            return (
              <TouchableOpacity
                key={btn.key}
                style={[
                  styles.menuPill,
                  isActive && styles.menuPillActive,
                  isActive && { borderColor: btn.color },
                ]}
                onPress={() => handleSelectCategory(btn.key)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.menuPillText,
                    isActive && { color: '#ffffff', fontWeight: '800' },
                  ]}
                >
                  {btn.label}
                </Text>
                {btn.count !== null && (
                  <View
                    style={[
                      styles.countBadge,
                      { backgroundColor: isActive ? btn.color : 'rgba(255, 255, 255, 0.12)' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.countBadgeText,
                        { color: isActive ? '#090d16' : btn.color },
                      ]}
                    >
                      {btn.count}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Feedback Banner */}
      {feedback && (
        <View
          style={[
            styles.feedbackBanner,
            feedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError,
          ]}
        >
          <Text style={styles.feedbackText}>{feedback.message}</Text>
        </View>
      )}

      {/* Search Bar & Script button */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Search name, phone, order ID..."
          placeholderTextColor="#64748b"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity
          style={styles.openScriptsBtn}
          onPress={() => setScriptsModalVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.openScriptsText}>📚 Scripts</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content List */}
      <ScrollView
        style={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7c3aed" />
        }
      >
        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#a855f7" style={{ marginTop: 40 }} />
        ) : activeCategory === 'ABANDONED_CARTS' ? (
          filteredCarts.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🛒✨</Text>
              <Text style={styles.emptyTitle}>No Abandoned Carts</Text>
              <Text style={styles.emptySub}>All prospective customer carts have been recovered.</Text>
            </View>
          ) : (
            filteredCarts.map((cart) => (
              <AbandonedCartCard
                key={cart.id}
                cart={cart}
                onRecover={handleRecoverCart}
                recovering={recoveringCartId === cart.id}
              />
            ))
          )
        ) : filteredOrders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🎉</Text>
            <Text style={styles.emptyTitle}>No Orders In This Menu</Text>
            <Text style={styles.emptySub}>No leads pending for this category.</Text>
          </View>
        ) : (
          filteredOrders.map((order) => (
            <OrderLeadCard
              key={order.id}
              order={order}
              onConfirm={handleOpenConfirm}
              onSchedule={handleOpenSchedule}
              onCancel={handleOpenCancel}
              onOpenScripts={handleOpenScripts}
            />
          ))
        )}
      </ScrollView>

      {/* CONFIRMATION MODAL */}
      <GlassModal
        visible={confirmModalVisible}
        onClose={() => setConfirmModalVisible(false)}
        title="✅ Confirm Order & Assign Hub"
      >
        {selectedOrder && (
          <View style={styles.modalContent}>
            <Text style={styles.modalSub}>
              Confirming will automatically match the customer's state with an active regional partner hub and deduct inventory stock.
            </Text>
            <View style={styles.modalDetailBox}>
              <Text style={styles.modalDetailText}>
                <Text style={{ fontWeight: 'bold', color: '#94a3b8' }}>Customer: </Text>
                {selectedOrder.customers?.first_name} {selectedOrder.customers?.last_name}
              </Text>
              <Text style={styles.modalDetailText}>
                <Text style={{ fontWeight: 'bold', color: '#94a3b8' }}>Address: </Text>
                {selectedOrder.shipping_address}
              </Text>
              <Text style={styles.modalDetailText}>
                <Text style={{ fontWeight: 'bold', color: '#94a3b8' }}>Total Amount: </Text>
                ₦{(selectedOrder.total_amount || 0).toLocaleString()} (POD)
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.modalSubmitBtn, { backgroundColor: '#059669' }]}
              onPress={executeConfirm}
              disabled={confirming}
              activeOpacity={0.8}
            >
              {confirming ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.modalSubmitText}>Confirm & Assign Dispatch Hub</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </GlassModal>

      {/* SCHEDULE MODAL */}
      <GlassModal
        visible={scheduleModalVisible}
        onClose={() => setScheduleModalVisible(false)}
        title="🗓️ Schedule Customer Callback"
      >
        {selectedOrder && (
          <View style={styles.modalContent}>
            <Text style={styles.inputLabel}>Callback Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.modalInput}
              value={scheduleDate}
              onChangeText={setScheduleDate}
              placeholder="e.g. 2026-08-05"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.inputLabel}>Follow-up Note / Reason</Text>
            <TextInput
              style={[styles.modalInput, { height: 70, textAlignVertical: 'top' }]}
              multiline
              value={scheduleComment}
              onChangeText={setScheduleComment}
              placeholder="e.g. Customer will be home on Friday after 4 PM"
              placeholderTextColor="#64748b"
            />

            <TouchableOpacity
              style={[styles.modalSubmitBtn, { backgroundColor: '#d97706' }]}
              onPress={executeSchedule}
              disabled={scheduling}
              activeOpacity={0.8}
            >
              {scheduling ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.modalSubmitText}>Save Scheduled Callback</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </GlassModal>

      {/* CANCEL MODAL */}
      <GlassModal
        visible={cancelModalVisible}
        onClose={() => setCancelModalVisible(false)}
        title="❌ Cancel Order"
      >
        {selectedOrder && (
          <View style={styles.modalContent}>
            <Text style={styles.inputLabel}>Select Reason for Cancellation</Text>
            {cancelReasonOptions.map((reason) => (
              <TouchableOpacity
                key={reason}
                style={[
                  styles.reasonOption,
                  cancelReason === reason && styles.reasonOptionSelected,
                ]}
                onPress={() => setCancelReason(reason)}
              >
                <Text
                  style={[
                    styles.reasonText,
                    cancelReason === reason && styles.reasonTextSelected,
                  ]}
                >
                  {reason}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.modalSubmitBtn, { backgroundColor: '#dc2626' }]}
              onPress={executeCancel}
              disabled={cancelling}
              activeOpacity={0.8}
            >
              {cancelling ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.modalSubmitText}>Confirm Cancellation</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </GlassModal>

      {/* SCRIPTS MODAL */}
      <ScriptsModal
        visible={scriptsModalVisible}
        onClose={() => setScriptsModalVisible(false)}
        selectedOrder={selectedOrder}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  menuScrollWrapper: {
    marginBottom: 12,
  },
  menuScrollContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  menuPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    gap: 8,
  },
  menuPillActive: {
    backgroundColor: 'rgba(124, 58, 237, 0.25)',
    borderWidth: 1.5,
  },
  menuPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
  },
  countBadge: {
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  countBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  feedbackBanner: {
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  feedbackSuccess: {
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
    borderWidth: 1,
    borderColor: '#10b981',
  },
  feedbackError: {
    backgroundColor: 'rgba(239, 68, 68, 0.25)',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  feedbackText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#f8fafc',
  },
  openScriptsBtn: {
    backgroundColor: '#7c3aed',
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  openScriptsText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  listContainer: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f8fafc',
  },
  emptySub: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 4,
  },
  modalContent: {
    paddingVertical: 4,
  },
  modalSub: {
    fontSize: 12,
    color: '#94a3b8',
    lineHeight: 18,
    marginBottom: 14,
  },
  modalDetailBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 16,
    gap: 6,
  },
  modalDetailText: {
    fontSize: 13,
    color: '#e2e8f0',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    color: '#ffffff',
    marginBottom: 14,
  },
  reasonOption: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 8,
  },
  reasonOptionSelected: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderColor: '#ef4444',
  },
  reasonText: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '500',
  },
  reasonTextSelected: {
    color: '#fca5a5',
    fontWeight: '700',
  },
  modalSubmitBtn: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  modalSubmitText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});
