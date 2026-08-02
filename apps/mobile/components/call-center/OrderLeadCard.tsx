import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { CallLeadOrder, formatPhoneWithCountryCode } from '../../lib/api/callCenter';

interface OrderLeadCardProps {
  order: CallLeadOrder;
  onConfirm: (order: CallLeadOrder) => void;
  onSchedule: (order: CallLeadOrder) => void;
  onCancel: (order: CallLeadOrder) => void;
  onOpenScripts: (order: CallLeadOrder) => void;
}

export function OrderLeadCard({
  order,
  onConfirm,
  onSchedule,
  onCancel,
  onOpenScripts,
}: OrderLeadCardProps) {
  const customer = order.customers || {};
  const customerName = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || 'Valued Customer';
  const phone = customer.phone || '';
  const cleanPhone = formatPhoneWithCountryCode(phone);
  const items = order.order_items || [];
  const totalAmount = (order.total_amount || 0).toLocaleString();

  const handlePhoneCall = () => {
    if (!phone) {
      Alert.alert('Missing Number', 'No phone number is attached to this order.');
      return;
    }
    Linking.openURL(`tel:${cleanPhone}`).catch(() => {
      Alert.alert('Error', 'Unable to initiate phone call from device.');
    });
  };

  const handleWhatsApp = () => {
    if (!phone) {
      Alert.alert('Missing Number', 'No phone number attached.');
      return;
    }
    const itemNames = items.map(i => `${i.quantity}x ${i.product_name}`).join(', ') || 'your item';
    const message = `Hello ${customerName}! 👋 This is Mufasa Lab customer support.\n\nWe received your order for *${itemNames}* (Total: ₦${totalAmount}).\n\nKindly confirm your delivery address: *${order.shipping_address || 'Same as listed'}* so we can dispatch immediately! 🚚`;
    const url = `https://wa.me/${cleanPhone.replace('+', '')}?text=${encodeURIComponent(message)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Unable to open WhatsApp.');
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'NEW':
        return { bg: 'rgba(59, 130, 246, 0.2)', text: '#60a5fa', border: '#3b82f6' };
      case 'SCHEDULED':
        return { bg: 'rgba(234, 179, 8, 0.2)', text: '#facc15', border: '#eab308' };
      case 'CONFIRMED':
        return { bg: 'rgba(16, 185, 129, 0.2)', text: '#34d399', border: '#10b981' };
      case 'CANCELLED':
        return { bg: 'rgba(239, 68, 68, 0.2)', text: '#f87171', border: '#ef4444' };
      default:
        return { bg: 'rgba(148, 163, 184, 0.2)', text: '#94a3b8', border: '#64748b' };
    }
  };

  const statusStyle = getStatusColor(order.status);

  return (
    <View style={styles.card}>
      {/* Top Header */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.customerName} numberOfLines={1}>{customerName}</Text>
          <Text style={styles.phoneText}>{phone || 'No phone number'}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
          <Text style={[styles.statusText, { color: statusStyle.text }]}>{order.status}</Text>
        </View>
      </View>

      {/* Address */}
      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>📍 Address:</Text>
        <Text style={styles.infoValue} numberOfLines={2}>
          {order.shipping_address || 'No shipping address provided'}
        </Text>
      </View>

      {/* Items & Price */}
      <View style={styles.itemsBox}>
        <View style={{ flex: 1 }}>
          <Text style={styles.itemsLabel}>Order Items:</Text>
          {items.length === 0 ? (
            <Text style={styles.itemsText}>1x Standard Package</Text>
          ) : (
            items.map((it, idx) => (
              <Text key={idx} style={styles.itemsText} numberOfLines={1}>
                • {it.quantity}x {it.product_name}
              </Text>
            ))
          )}
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Total (POD)</Text>
          <Text style={styles.priceValue}>₦{totalAmount}</Text>
        </View>
      </View>

      {/* Scheduled note if applicable */}
      {order.status === 'SCHEDULED' && order.scheduled_date && (
        <View style={styles.scheduledBanner}>
          <Text style={styles.scheduledText}>
            🗓️ Callback Date: {new Date(order.scheduled_date).toLocaleDateString()}
          </Text>
          {order.follow_up_comment ? (
            <Text style={styles.scheduledNote}>Note: {order.follow_up_comment}</Text>
          ) : null}
        </View>
      )}

      {/* 1-Tap Quick Action Buttons */}
      <View style={styles.quickActionsRow}>
        <TouchableOpacity
          style={[styles.quickBtn, styles.callBtn]}
          onPress={handlePhoneCall}
          activeOpacity={0.8}
        >
          <Text style={styles.quickBtnText}>📞 Call Customer</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickBtn, styles.whatsappBtn]}
          onPress={handleWhatsApp}
          activeOpacity={0.8}
        >
          <Text style={styles.quickBtnText}>💬 WhatsApp</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickBtn, styles.scriptBtn]}
          onPress={() => onOpenScripts(order)}
          activeOpacity={0.8}
        >
          <Text style={styles.quickBtnText}>📚 Pitch Script</Text>
        </TouchableOpacity>
      </View>

      {/* Lead Status Actions (Confirm / Schedule / Cancel) */}
      {order.status === 'NEW' || order.status === 'SCHEDULED' ? (
        <View style={styles.decisionRow}>
          <TouchableOpacity
            style={[styles.decisionBtn, styles.confirmBtn]}
            onPress={() => onConfirm(order)}
            activeOpacity={0.8}
          >
            <Text style={styles.decisionBtnText}>✅ Confirm & Dispatch</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.decisionBtn, styles.scheduleBtn]}
            onPress={() => onSchedule(order)}
            activeOpacity={0.8}
          >
            <Text style={styles.decisionBtnText}>🗓️ Schedule</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.decisionBtn, styles.cancelBtn]}
            onPress={() => onCancel(order)}
            activeOpacity={0.8}
          >
            <Text style={styles.decisionBtnText}>❌ Cancel</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
  },
  phoneText: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  infoRow: {
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 13,
    color: '#cbd5e1',
    lineHeight: 18,
  },
  itemsBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  itemsLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 4,
  },
  itemsText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#e2e8f0',
  },
  priceContainer: {
    alignItems: 'flex-end',
    paddingLeft: 8,
  },
  priceLabel: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '600',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#4ade80',
  },
  scheduledBanner: {
    backgroundColor: 'rgba(234, 179, 8, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(234, 179, 8, 0.3)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  scheduledText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#facc15',
  },
  scheduledNote: {
    fontSize: 11,
    color: '#fef08a',
    marginTop: 2,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  quickBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callBtn: {
    backgroundColor: '#2563eb',
  },
  whatsappBtn: {
    backgroundColor: '#16a34a',
  },
  scriptBtn: {
    backgroundColor: '#9333ea',
  },
  quickBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  decisionRow: {
    flexDirection: 'row',
    gap: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  decisionBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtn: {
    backgroundColor: '#059669',
    flex: 1.5,
  },
  scheduleBtn: {
    backgroundColor: '#d97706',
  },
  cancelBtn: {
    backgroundColor: '#dc2626',
  },
  decisionBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
});
