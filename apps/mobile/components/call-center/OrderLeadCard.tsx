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
import { ThemeColors } from '../../lib/theme';

interface OrderLeadCardProps {
  order: CallLeadOrder;
  onConfirm: (order: CallLeadOrder) => void;
  onSchedule: (order: CallLeadOrder) => void;
  onCancel: (order: CallLeadOrder) => void;
  onOpenScripts: (order: CallLeadOrder) => void;
  theme?: ThemeColors;
}

export function OrderLeadCard({
  order,
  onConfirm,
  onSchedule,
  onCancel,
  onOpenScripts,
  theme,
}: OrderLeadCardProps) {
  const isDark = theme?.mode !== 'light';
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
        return {
          bg: isDark ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.12)',
          text: isDark ? '#60a5fa' : '#2563eb',
          border: isDark ? '#3b82f6' : '#93c5fd',
        };
      case 'SCHEDULED':
        return {
          bg: isDark ? 'rgba(234, 179, 8, 0.2)' : 'rgba(234, 179, 8, 0.15)',
          text: isDark ? '#facc15' : '#b45309',
          border: isDark ? '#eab308' : '#fde047',
        };
      case 'CONFIRMED':
        return {
          bg: isDark ? 'rgba(34, 197, 94, 0.2)' : 'rgba(34, 197, 94, 0.15)',
          text: isDark ? '#4ade80' : '#15803d',
          border: isDark ? '#22c55e' : '#86efac',
        };
      case 'CANCELLED':
        return {
          bg: isDark ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.15)',
          text: isDark ? '#f87171' : '#b91c1c',
          border: isDark ? '#ef4444' : '#fca5a5',
        };
      default:
        return {
          bg: isDark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(148, 163, 184, 0.15)',
          text: isDark ? '#cbd5e1' : '#475569',
          border: isDark ? '#64748b' : '#cbd5e1',
        };
    }
  };

  const statusStyle = getStatusColor(order.status);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme?.cardBackground || (isDark ? 'rgba(15, 23, 42, 0.75)' : 'rgba(255, 255, 255, 0.85)'),
          borderColor: theme?.cardBorder || (isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(226, 232, 240, 0.80)'),
          shadowColor: theme?.cardShadow || (isDark ? '#000' : 'rgba(31, 38, 135, 0.08)'),
        },
      ]}
    >
      {/* Customer Name & Status Header */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text
            style={[
              styles.customerName,
              { color: theme?.text || (isDark ? '#f8fafc' : '#0f172a') },
            ]}
            numberOfLines={1}
          >
            {customerName}
          </Text>
          <Text
            style={[
              styles.phoneText,
              { color: theme?.textMuted || (isDark ? '#94a3b8' : '#64748b') },
            ]}
          >
            {phone || 'No phone provided'}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
          <Text style={[styles.statusText, { color: statusStyle.text }]}>{order.status}</Text>
        </View>
      </View>

      {/* Address & City */}
      <View style={styles.infoRow}>
        <Text style={[styles.infoLabel, { color: theme?.textMuted || (isDark ? '#64748b' : '#94a3b8') }]}>📍 Delivery Address:</Text>
        <Text
          style={[
            styles.infoValue,
            { color: theme?.textSecondary || (isDark ? '#cbd5e1' : '#334155') },
          ]}
          numberOfLines={2}
        >
          {order.shipping_address || 'No address specified'}
          {order.shipping_city ? ` (${order.shipping_city})` : ''}
        </Text>
      </View>

      {/* Order Items & Price Pill Box */}
      <View
        style={[
          styles.itemsBox,
          {
            backgroundColor: theme?.innerBoxBg || (isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(248, 250, 252, 0.90)'),
            borderColor: theme?.innerBoxBorder || (isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(226, 232, 240, 0.80)'),
          },
        ]}
      >
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={[styles.itemsLabel, { color: theme?.textMuted || (isDark ? '#94a3b8' : '#64748b') }]}>Items Ordered:</Text>
          {items.length === 0 ? (
            <Text style={[styles.itemsText, { color: theme?.text || (isDark ? '#e2e8f0' : '#1e293b') }]}>1x Standard Package</Text>
          ) : (
            items.map((item, idx) => (
              <Text
                key={item.id || idx}
                style={[
                  styles.itemsText,
                  { color: theme?.text || (isDark ? '#e2e8f0' : '#1e293b') },
                ]}
                numberOfLines={1}
              >
                • {item.quantity}x {item.product_name}
              </Text>
            ))
          )}
        </View>
        <View style={styles.priceContainer}>
          <Text style={[styles.priceLabel, { color: theme?.textMuted || (isDark ? '#94a3b8' : '#64748b') }]}>Total (COD)</Text>
          <Text style={[styles.priceValue, { color: isDark ? '#4ade80' : '#059669' }]}>₦{totalAmount}</Text>
        </View>
      </View>

      {/* Scheduled Info (if scheduled) */}
      {order.scheduled_date ? (
        <View
          style={[
            styles.scheduledBanner,
            {
              backgroundColor: isDark ? 'rgba(234, 179, 8, 0.12)' : 'rgba(234, 179, 8, 0.10)',
              borderColor: isDark ? 'rgba(234, 179, 8, 0.30)' : 'rgba(234, 179, 8, 0.25)',
            },
          ]}
        >
          <Text style={[styles.scheduledText, { color: isDark ? '#facc15' : '#b45309' }]}>
            🗓️ Scheduled for: {order.scheduled_date} {order.scheduled_time_slot ? `(${order.scheduled_time_slot})` : ''}
          </Text>
          {order.scheduled_note ? (
            <Text style={[styles.scheduledNote, { color: isDark ? '#fef08a' : '#78350f' }]}>
              Note: {order.scheduled_note}
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* Fast Contact Actions */}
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
          <Text style={styles.quickBtnText}>📜 Scripts</Text>
        </TouchableOpacity>
      </View>

      {/* Call Disposition / Outcome Decision Bar */}
      {order.status !== 'CONFIRMED' && order.status !== 'CANCELLED' ? (
        <View
          style={[
            styles.decisionRow,
            {
              borderTopColor: theme?.cardBorder || (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(226, 232, 240, 0.80)'),
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.decisionBtn, styles.confirmBtn]}
            onPress={() => onConfirm(order)}
            activeOpacity={0.8}
          >
            <Text style={styles.decisionBtnText}>✓ Confirm Order</Text>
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
            <Text style={styles.decisionBtnText}>✕ Cancel</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 3,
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
  },
  phoneText: {
    fontSize: 13,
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
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 13,
    lineHeight: 18,
  },
  itemsBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
  },
  itemsLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemsText: {
    fontSize: 12,
    fontWeight: '500',
  },
  priceContainer: {
    alignItems: 'flex-end',
    paddingLeft: 8,
  },
  priceLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  scheduledBanner: {
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
  },
  scheduledText: {
    fontSize: 12,
    fontWeight: '700',
  },
  scheduledNote: {
    fontSize: 11,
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
