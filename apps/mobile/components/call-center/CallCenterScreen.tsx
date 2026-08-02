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
import { ThemeColors } from '../../lib/theme';

interface CallCenterScreenProps {
  category?: CallMenuCategory;
  onCategoryChange?: (category: CallMenuCategory) => void;
  theme?: ThemeColors;
}

export function CallCenterScreen({ category, onCategoryChange, theme }: CallCenterScreenProps) {
  const isDark = theme?.mode !== 'light';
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
            phone: '08023456789',
            state: 'Lagos',
            address: '14 Admiralty Way, Lekki Phase 1',
            total_amount: 35000,
            quantity: 1,
            products: { name: 'Mufasa Hair Growth Treatment (Pro)' },
          },
        ]);
        setOrders([]);
      } else {
        setOrders([
          {
            id: 'ord-101',
            status: activeCategory === 'TODAY_SCHEDULE' ? 'SCHEDULED' : 'NEW',
            total_amount: 48500,
            shipping_address: 'Block B4 Flat 3, 1004 Estate, Victoria Island',
            shipping_city: 'Lagos',
            scheduled_date: activeCategory === 'TODAY_SCHEDULE' ? '2026-08-02' : undefined,
            customers: {
              first_name: 'Chinedu',
              last_name: 'Eze',
              phone: '08123456780',
            },
            order_items: [
              { id: 'item-1', product_name: 'Herbal Beard Oil Max', quantity: 2, unit_price: 24250 },
            ],
          },
          {
            id: 'ord-102',
            status: 'NEW',
            total_amount: 22000,
            shipping_address: '15 Gana Street, Maitama',
            shipping_city: 'Abuja',
            customers: {
              first_name: 'Fatima',
              last_name: 'Bello',
              phone: '09012345678',
            },
            order_items: [
              { id: 'item-2', product_name: 'Skin Radiance Glow Butter', quantity: 1, unit_price: 22000 },
            ],
          },
        ]);
        setCarts([]);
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

  // Action Handlers
  const handleOpenConfirm = (order: CallLeadOrder) => {
    setSelectedOrder(order);
    setConfirmModalVisible(true);
  };

  const handleOpenSchedule = (order: CallLeadOrder) => {
    setSelectedOrder(order);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setScheduleDate(tomorrow.toISOString().split('T')[0]);
    setScheduleComment('');
    setScheduleModalVisible(true);
  };

  const handleOpenCancel = (order: CallLeadOrder) => {
    setSelectedOrder(order);
    setCancelReason('Customer changed mind');
    setCancelModalVisible(true);
  };

  const handleOpenScripts = (order: CallLeadOrder) => {
    setSelectedOrder(order);
    setScriptsModalVisible(true);
  };

  const executeConfirm = async () => {
    if (!selectedOrder) return;
    setConfirming(true);
    try {
      const res = await confirmOrderMobile(selectedOrder.id);
      setConfirmModalVisible(false);
      showNotification(`Order confirmed! Assigned to regional hub (${res.hub_name || 'Matched Hub'}).`);
      loadData();
    } catch (err: any) {
      showNotification(err.message || 'Failed to confirm order', 'error');
    } finally {
      setConfirming(false);
    }
  };

  const executeSchedule = async () => {
    if (!selectedOrder || !scheduleDate) return;
    setScheduling(true);
    try {
      await scheduleOrderMobile(selectedOrder.id, scheduleDate, scheduleComment);
      setScheduleModalVisible(false);
      showNotification(`Callback scheduled for ${scheduleDate}!`);
      loadData();
    } catch (err: any) {
      showNotification(err.message || 'Failed to schedule', 'error');
    } finally {
      setScheduling(false);
    }
  };

  const executeCancel = async () => {
    if (!selectedOrder) return;
    setCancelling(true);
    try {
      await markOrderCancelledMobile(selectedOrder.id, cancelReason);
      setCancelModalVisible(false);
      showNotification('Order marked as cancelled.');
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
      showNotification('Cart recovered and converted to active order! 🎉');
      loadData();
    } catch (err: any) {
      showNotification(err.message || 'Failed to recover cart', 'error');
    } finally {
      setRecoveringCartId(null);
    }
  };

  // Filter Logic
  const q = searchQuery.toLowerCase().trim();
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
          style={[
            styles.searchInput,
            {
              backgroundColor: isDark ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.92)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(226, 232, 240, 0.95)',
              color: isDark ? '#f8fafc' : '#0f172a',
            },
          ]}
          placeholder="🔍 Search name, phone, order ID..."
          placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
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
              <Text style={[styles.emptyTitle, { color: isDark ? '#f8fafc' : '#0f172a' }]}>
                No Abandoned Carts
              </Text>
              <Text style={[styles.emptySub, { color: isDark ? '#64748b' : '#64748b' }]}>
                All prospective customer carts have been recovered.
              </Text>
            </View>
          ) : (
            filteredCarts.map((cart) => (
              <AbandonedCartCard
                key={cart.id}
                cart={cart}
                onRecover={handleRecoverCart}
                recovering={recoveringCartId === cart.id}
                theme={theme}
              />
            ))
          )
        ) : filteredOrders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🎉</Text>
            <Text style={[styles.emptyTitle, { color: isDark ? '#f8fafc' : '#0f172a' }]}>
              No Orders In This Menu
            </Text>
            <Text style={[styles.emptySub, { color: isDark ? '#64748b' : '#64748b' }]}>
              No leads pending for this category.
            </Text>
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
              theme={theme}
            />
          ))
        )}
      </ScrollView>

      {/* CONFIRMATION MODAL */}
      <GlassModal
        visible={confirmModalVisible}
        onClose={() => setConfirmModalVisible(false)}
        title="✅ Confirm Order & Assign Hub"
        theme={theme}
      >
        {selectedOrder && (
          <View style={styles.modalContent}>
            <Text style={[styles.modalSub, { color: isDark ? '#94a3b8' : '#64748b' }]}>
              Confirming will automatically match the customer's state with an active regional partner hub and deduct inventory stock.
            </Text>
            <View
              style={[
                styles.modalDetailBox,
                {
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(241, 245, 249, 0.8)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(226, 232, 240, 0.9)',
                },
              ]}
            >
              <Text style={[styles.modalDetailText, { color: isDark ? '#e2e8f0' : '#1e293b' }]}>
                <Text style={{ fontWeight: 'bold', color: isDark ? '#94a3b8' : '#64748b' }}>Customer: </Text>
                {selectedOrder.customers?.first_name} {selectedOrder.customers?.last_name}
              </Text>
              <Text style={[styles.modalDetailText, { color: isDark ? '#e2e8f0' : '#1e293b' }]}>
                <Text style={{ fontWeight: 'bold', color: isDark ? '#94a3b8' : '#64748b' }}>Address: </Text>
                {selectedOrder.shipping_address}
              </Text>
              <Text style={[styles.modalDetailText, { color: isDark ? '#e2e8f0' : '#1e293b' }]}>
                <Text style={{ fontWeight: 'bold', color: isDark ? '#94a3b8' : '#64748b' }}>Total Amount: </Text>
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
        theme={theme}
      >
        {selectedOrder && (
          <View style={styles.modalContent}>
            <Text style={[styles.inputLabel, { color: isDark ? '#94a3b8' : '#475569' }]}>
              Callback Date (YYYY-MM-DD)
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: isDark ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.95)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(203, 213, 225, 0.9)',
                  color: isDark ? '#ffffff' : '#0f172a',
                },
              ]}
              value={scheduleDate}
              onChangeText={setScheduleDate}
              placeholder="e.g. 2026-08-05"
              placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
            />

            <Text style={[styles.inputLabel, { color: isDark ? '#94a3b8' : '#475569' }]}>
              Follow-up Note / Reason
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  height: 70,
                  textAlignVertical: 'top',
                  backgroundColor: isDark ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.95)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(203, 213, 225, 0.9)',
                  color: isDark ? '#ffffff' : '#0f172a',
                },
              ]}
              multiline
              value={scheduleComment}
              onChangeText={setScheduleComment}
              placeholder="e.g. Customer will be home on Friday after 4 PM"
              placeholderTextColor={isDark ? '#64748b' : '#94a3b8'}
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
        theme={theme}
      >
        {selectedOrder && (
          <View style={styles.modalContent}>
            <Text style={[styles.inputLabel, { color: isDark ? '#94a3b8' : '#475569' }]}>
              Select Reason for Cancellation
            </Text>
            {cancelReasonOptions.map((reason) => (
              <TouchableOpacity
                key={reason}
                style={[
                  styles.reasonOption,
                  {
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(241, 245, 249, 0.8)',
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(226, 232, 240, 0.9)',
                  },
                  cancelReason === reason && styles.reasonOptionSelected,
                ]}
                onPress={() => setCancelReason(reason)}
              >
                <Text
                  style={[
                    styles.reasonText,
                    { color: isDark ? '#cbd5e1' : '#334155' },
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
        theme={theme}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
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
  },
  emptySub: {
    fontSize: 13,
    marginTop: 4,
  },
  modalContent: {
    paddingVertical: 4,
  },
  modalSub: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 14,
  },
  modalDetailBox: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    marginBottom: 16,
    gap: 6,
  },
  modalDetailText: {
    fontSize: 13,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    marginBottom: 14,
  },
  reasonOption: {
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  reasonOptionSelected: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderColor: '#ef4444',
  },
  reasonText: {
    fontSize: 13,
    fontWeight: '500',
  },
  reasonTextSelected: {
    color: '#ef4444',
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
