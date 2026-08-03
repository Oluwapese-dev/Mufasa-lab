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
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { supabase } from '../../lib/supabase';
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
  discardAbandonedCartMobile,
} from '../../lib/api/callCenter';
import { LogoSpinner } from '../ui/LogoSpinner';
import { OrderLeadCard } from './OrderLeadCard';
import { AbandonedCartCard } from './AbandonedCartCard';
import { GlassModal } from '../ui/GlassModal';
import { ScriptsModal } from './ScriptsModal';
import { ThemeColors, lightTheme, darkTheme } from '../../lib/theme';
import { useAuth } from '../../lib/AuthContext';

interface CallCenterScreenProps {
  category?: CallMenuCategory;
  onCategoryChange?: (category: CallMenuCategory) => void;
  theme?: ThemeColors;
}

export function CallCenterScreen({ category, onCategoryChange, theme: propTheme }: CallCenterScreenProps) {
  const theme = propTheme || darkTheme;
  const isDark = theme.mode !== 'light';
  const { callRep } = useAuth();
  const activeRepId = callRep?.id;
  const isSuperAdmin = callRep?.isSuperAdmin;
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

  // Confirm Modal
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [confirming, setConfirming] = useState(false);

  // Scripts Modal
  const [scriptsModalVisible, setScriptsModalVisible] = useState(false);
  const [selectedCart, setSelectedCart] = useState<AbandonedCart | null>(null);

  // Schedule Modal
  const [scheduleModalVisible, setScheduleModalVisible] = useState(false);
  const [scheduleDate, setScheduleDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');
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
        fetchCallCenterCategoryData(activeCategory, activeRepId, isSuperAdmin),
        fetchCallCenterMenuCounts(activeRepId, isSuperAdmin),
      ]);

      if (catData.type === 'CARTS') {
        setCarts(catData.items as AbandonedCart[]);
        setOrders([]);
      } else {
        setOrders(catData.items as unknown as CallLeadOrder[]);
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

  useEffect(() => {
    // Listen for realtime changes on orders and abandoned_carts to update the UI live
    const ordersSub = supabase
      .channel('call_center_ui_orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        loadData();
      })
      .subscribe();

    const cartsSub = supabase
      .channel('call_center_ui_carts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'abandoned_carts' }, () => {
        loadData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(ordersSub);
      supabase.removeChannel(cartsSub);
    };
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
    tomorrow.setHours(10, 0, 0, 0); // Default to 10 AM
    setScheduleDate(tomorrow);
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
    setSelectedCart(null);
    setScriptsModalVisible(true);
  };

  const handleOpenScriptsForCart = (cart: AbandonedCart) => {
    setSelectedCart(cart);
    setSelectedOrder(null);
    setScriptsModalVisible(true);
  };

  const handleClaimCart = async (cart: AbandonedCart) => {
    if (!activeRepId) {
      showNotification('You must be logged in to claim a cart', 'error');
      return;
    }
    
    setRecoveringCartId(cart.id);
    try {
      const { error } = await supabase
        .from('abandoned_carts')
        .update({ assigned_call_rep_id: activeRepId })
        .eq('id', cart.id)
        .is('assigned_call_rep_id', null); // Safety check so we only claim unassigned carts
        
      if (error) throw error;
      showNotification('Cart claimed successfully!');
      loadData();
    } catch (err: any) {
      console.log('Error claiming cart:', err);
      showNotification('Failed to claim cart, it may have already been claimed.', 'error');
    } finally {
      setRecoveringCartId(null);
    }
  };

  const executeConfirm = async () => {
    if (!selectedOrder) return;
    setConfirming(true);
    try {
      const res = await confirmOrderMobile(selectedOrder.id);
      setConfirmModalVisible(false);
      showNotification(`Order confirmed! Assigned to regional hub (${res.hubName || 'Matched Hub'}).`);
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
      // Format date in local time to avoid UTC timezone shift issues
      const yyyy = scheduleDate.getFullYear();
      const mm = String(scheduleDate.getMonth() + 1).padStart(2, '0');
      const dd = String(scheduleDate.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      
      const timeStr = scheduleDate.toTimeString().substring(0, 5); // HH:mm
      
      await scheduleOrderMobile(selectedOrder.id, dateStr, timeStr, scheduleComment);
      setScheduleModalVisible(false);
      showNotification(`Callback scheduled for ${dateStr} at ${timeStr}!`);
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

  const handleDiscardCart = async (cart: AbandonedCart) => {
    try {
      await discardAbandonedCartMobile(cart.id);
      showNotification('Abandoned cart dismissed.');
      loadData();
    } catch (err: any) {
      showNotification(err.message || 'Failed to dismiss cart', 'error');
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setScheduleDate(selectedDate);
      if (Platform.OS === 'android' && pickerMode === 'date') {
        setPickerMode('time');
        setShowDatePicker(true);
      }
    }
  };

  const openDatePicker = () => {
    setPickerMode('date');
    if (Platform.OS === 'ios') {
      setPickerMode('datetime' as any);
    }
    setShowDatePicker(true);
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


      {/* Main Content List */}
      <ScrollView
        style={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
        }
      >
        {loading && !refreshing ? (
          <LogoSpinner size={180} isDark={theme.mode !== 'light'} style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 300 }} />
        ) : activeCategory === 'ABANDONED_CARTS' ? (
          filteredCarts.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🛒✨</Text>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                No Abandoned Carts
              </Text>
              <Text style={[styles.emptySub, { color: theme.textMuted }]}>
                All prospective customer carts have been recovered.
              </Text>
            </View>
          ) : (
            filteredCarts.map((cart) => (
              <AbandonedCartCard
                key={cart.id}
                cart={cart}
                onRecover={handleRecoverCart}
                onDiscard={handleDiscardCart}
                onOpenScripts={handleOpenScriptsForCart}
                onClaim={handleClaimCart}
                activeRepId={activeRepId}
                recovering={recoveringCartId === cart.id}
                theme={theme}
              />
            ))
          )
        ) : filteredOrders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🎉</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              No Orders In This Menu
            </Text>
            <Text style={[styles.emptySub, { color: theme.textMuted }]}>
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
            <Text style={[styles.modalSub, { color: theme.textMuted }]}>
              Confirming will automatically match the customer's state with an active regional partner hub and deduct inventory stock.
            </Text>
            <View
              style={[
                styles.modalDetailBox,
                {
                  backgroundColor: theme.innerBoxBg,
                  borderColor: theme.innerBoxBorder,
                },
              ]}
            >
              <Text style={[styles.modalDetailText, { color: theme.text }]}>
                <Text style={{ fontWeight: 'bold', color: theme.textMuted }}>Customer: </Text>
                {selectedOrder.customers?.first_name} {selectedOrder.customers?.last_name}
              </Text>
              <Text style={[styles.modalDetailText, { color: theme.text }]}>
                <Text style={{ fontWeight: 'bold', color: theme.textMuted }}>Address: </Text>
                {selectedOrder.shipping_address}
              </Text>
              <Text style={[styles.modalDetailText, { color: theme.text }]}>
                <Text style={{ fontWeight: 'bold', color: theme.textMuted }}>Total Amount: </Text>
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
            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
              Callback Date & Time
            </Text>
            <TouchableOpacity
              onPress={openDatePicker}
              style={[
                styles.modalInput,
                {
                  backgroundColor: theme.inputBackground,
                  borderColor: theme.inputBorder,
                  justifyContent: 'center',
                },
              ]}
              activeOpacity={0.8}
            >
              {Platform.OS === 'web' ? (
                React.createElement('input', {
                  type: 'datetime-local',
                  value: new Date(scheduleDate.getTime() - scheduleDate.getTimezoneOffset() * 60000).toISOString().slice(0, 16),
                  onChange: (e: any) => {
                    if (e.target.value) {
                      setScheduleDate(new Date(e.target.value));
                    }
                  },
                  style: {
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: theme.text,
                    width: '100%',
                    outline: 'none',
                    fontFamily: 'inherit',
                    fontSize: 14,
                  }
                })
              ) : (
                <Text style={{ color: theme.text }}>
                  {scheduleDate.toLocaleString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </Text>
              )}
            </TouchableOpacity>

            {showDatePicker && Platform.OS !== 'web' && (
              <DateTimePicker
                value={scheduleDate}
                mode={pickerMode as any}
                is24Hour={false}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDateChange}
                textColor={theme.text}
              />
            )}

            <Text style={[styles.inputLabel, { color: theme.textSecondary, marginTop: 12 }]}>
              Follow-up Note / Reason
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  height: 70,
                  textAlignVertical: 'top',
                  backgroundColor: theme.inputBackground,
                  borderColor: theme.inputBorder,
                  color: theme.text,
                },
              ]}
              multiline
              value={scheduleComment}
              onChangeText={setScheduleComment}
              placeholder="e.g. Customer will be home on Friday after 4 PM"
              placeholderTextColor={theme.textMuted}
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
            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
              Select Reason for Cancellation
            </Text>
            {cancelReasonOptions.map((reason) => (
              <TouchableOpacity
                key={reason}
                style={[
                  styles.reasonOption,
                  {
                    backgroundColor: theme.innerBoxBg,
                    borderColor: theme.innerBoxBorder,
                  },
                  cancelReason === reason && {
                    backgroundColor: theme.dangerBg,
                    borderColor: theme.danger,
                  },
                ]}
                onPress={() => setCancelReason(reason)}
              >
                <Text
                  style={[
                    styles.reasonText,
                    { color: theme.textSecondary },
                    cancelReason === reason && { color: theme.danger, fontWeight: '700' },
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

      {/* Script Modal */}
      {scriptsModalVisible && (
        <ScriptsModal
          visible={scriptsModalVisible}
          onClose={() => setScriptsModalVisible(false)}
          selectedOrder={selectedOrder}
          selectedCart={selectedCart}
          theme={theme}
        />
      )}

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
