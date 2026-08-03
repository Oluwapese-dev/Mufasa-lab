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
import { GlassCard } from '../ui/GlassCard';
import { calculateRFMSegment } from '../../lib/utils/rfm';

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
  const whatsapp = customer.whatsapp || phone;
  const cleanWhatsapp = formatPhoneWithCountryCode(whatsapp);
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

  const handleWhatsAppChat = () => {
    if (!whatsapp && !phone) {
      Alert.alert('Missing Number', 'No WhatsApp or phone number attached.');
      return;
    }
    const url = `https://wa.me/${cleanWhatsapp.replace(/[^0-9]/g, '')}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Unable to open WhatsApp.');
    });
  };

  const handleWhatsAppShare = () => {
    const formattedWhatsapp = cleanWhatsapp;
    const itemsText = items.map(i => `${i.product_name} (${i.quantity}Qty)`).join(', ');
    const address = order.shipping_address || 'Address not specified';
    const state = customer.state ? customer.state : (order.shipping_city || '');
    const date = new Date().toLocaleDateString('en-GB');

    const message = 
      `Order #${order.id.slice(0, 8)}\n` +
      `${date}\n` +
      `${customerName}\n` +
      `${cleanPhone}\n` +
      `${formattedWhatsapp}\n` +
      `${address}, ${state}\n` +
      `${itemsText}\n` +
      `₦${totalAmount} (Payment on Delivery)`;

    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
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
    <GlassCard theme={theme} style={styles.cardContainer}>
      {/* Customer Name & Status Header */}
      <View style={[styles.headerRow, { borderBottomColor: theme?.innerBoxBorder || 'rgba(255,255,255,0.1)', borderBottomWidth: 1, paddingBottom: 12, marginBottom: 12 }]}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={[styles.customerName, { color: theme?.text || (isDark ? '#f8fafc' : '#0f172a') }]} numberOfLines={1}>
            {customerName}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
            {(() => {
              const rfm = calculateRFMSegment(customer.last_order_date, customer.total_orders, customer.ltv);
              return (
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: `${rfm.color}20`, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 12 }}>
                  <Text style={{ fontSize: 10 }}>{rfm.icon} </Text>
                  <Text style={{ fontSize: 10, color: rfm.color, fontWeight: '600' }}>{rfm.segment}</Text>
                </View>
              );
            })()}
            <Text style={[styles.orderIdText, { color: theme?.textMuted || (isDark ? '#94a3b8' : '#64748b'), marginTop: 0 }]}>
              #{order.id.slice(0, 8)}
            </Text>
            {(() => {
              const repName = Array.isArray(order.call_reps) 
                ? order.call_reps[0]?.name 
                : order.call_reps?.name;
              
              // if (!repName && !order.call_reps) return null;
              
              return (
                <View style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#f1f5f9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                  <Text style={{ fontSize: 10, color: theme?.textMuted || (isDark ? '#94a3b8' : '#475569') }}>👤 {repName || JSON.stringify(order.call_reps)}</Text>
                </View>
              );
            })()}
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
          <Text style={[styles.statusText, { color: statusStyle.text }]}>{order.status}</Text>
        </View>
      </View>

      {/* Contact Info Rows */}
      <View style={{ marginBottom: 16, gap: 12 }}>
        {/* Phone Call Row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: theme?.text || (isDark ? '#f8fafc' : '#334155') }}>
            {cleanPhone || 'No phone'}
          </Text>
          <TouchableOpacity style={styles.actionPillBlue} onPress={handlePhoneCall} activeOpacity={0.7}>
            <Text style={styles.actionPillBlueText}>📞 Call Now</Text>
          </TouchableOpacity>
        </View>
        
        {/* WhatsApp Call Row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: isDark ? '#4ade80' : '#059669' }}>
            {cleanWhatsapp || 'No WhatsApp'} <Text style={{ fontSize: 12, fontWeight: '400', color: theme?.textMuted || '#94a3b8' }}>(WhatsApp)</Text>
          </Text>
          <TouchableOpacity style={styles.actionPillEmerald} onPress={handleWhatsAppChat} activeOpacity={0.7}>
            <Text style={styles.actionPillEmeraldText}>💬 WA Chat</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Address & City */}
      <View style={[styles.infoBox, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.35)', borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.6)' }]}>
        <Text style={[styles.infoLabel, { color: theme?.text || (isDark ? '#f8fafc' : '#1e293b') }]}>📍 Delivery Address:</Text>
        <Text style={[styles.infoValue, { color: theme?.textMuted || (isDark ? '#94a3b8' : '#64748b') }]} numberOfLines={2}>
          {order.shipping_address || 'No address specified'}
          {order.shipping_city ? ` (${order.shipping_city})` : ''}
        </Text>
      </View>

      {/* Order Items */}
      {items.length > 0 && (
        <View style={[styles.infoBox, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.35)', borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.6)' }]}>
          <Text style={[styles.infoLabel, { color: theme?.text || (isDark ? '#f8fafc' : '#1e293b') }]}>📦 Product Details:</Text>
          {items.map((item, idx) => (
            <View key={item.id || idx} style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
              <Text style={[styles.itemsText, { color: theme?.textMuted || (isDark ? '#94a3b8' : '#64748b'), flex: 1 }]} numberOfLines={1}>
                {item.quantity}x {item.product_name}
              </Text>
              <Text style={{ fontSize: 13, fontWeight: '700', color: theme?.text || (isDark ? '#f8fafc' : '#1e293b') }}>
                ₦{(item.price || 0).toLocaleString()}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Total COD Amount Box */}
      <View style={styles.totalCodBox}>
        <Text style={styles.totalCodLabel}>Total COD Amount:</Text>
        <Text style={styles.totalCodValue}>₦{totalAmount}</Text>
      </View>

      {/* Scheduled Info (if scheduled) */}
      {order.scheduled_date ? (
        <View style={[styles.scheduledBanner, { backgroundColor: isDark ? 'rgba(234, 179, 8, 0.12)' : 'rgba(234, 179, 8, 0.10)', borderColor: isDark ? 'rgba(234, 179, 8, 0.30)' : 'rgba(234, 179, 8, 0.25)' }]}>
          <Text style={[styles.scheduledText, { color: isDark ? '#facc15' : '#b45309' }]}>
            🗓️ Scheduled for: {order.scheduled_date}
          </Text>
          {order.follow_up_comment ? (
            <Text style={[styles.scheduledNote, { color: isDark ? '#fef08a' : '#78350f' }]}>
              Note: {order.follow_up_comment}
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* Share Details via WhatsApp Button */}
      <TouchableOpacity style={styles.shareBtn} onPress={handleWhatsAppShare} activeOpacity={0.8}>
        <Text style={styles.shareBtnText}>💬 Share Details via WhatsApp</Text>
      </TouchableOpacity>

      {/* Call Disposition / Outcome Decision Bar */}
      {order.status !== 'CONFIRMED' && order.status !== 'CANCELLED' ? (
        <View style={{ flexDirection: 'row', gap: 8, paddingTop: 12 }}>
          <TouchableOpacity style={[styles.decisionBtn, styles.cancelBtn]} onPress={() => onCancel(order)} activeOpacity={0.8}>
            <Text style={styles.cancelBtnText}>✕ Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.decisionBtn, styles.scheduleBtn]} onPress={() => onSchedule(order)} activeOpacity={0.8}>
            <Text style={styles.scheduleBtnText}>🗓️ Schedule</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.decisionBtn, styles.confirmBtn]} onPress={() => onConfirm(order)} activeOpacity={0.8}>
            <Text style={styles.decisionBtnText}>✓ Confirm</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
  },
  orderIdText: {
    fontSize: 12,
    marginTop: 2,
    fontFamily: 'monospace',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  actionPillBlue: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderColor: 'rgba(59, 130, 246, 0.2)',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  actionPillBlueText: {
    color: '#2563eb',
    fontSize: 12,
    fontWeight: '600',
  },
  actionPillEmerald: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  actionPillEmeraldText: {
    color: '#059669',
    fontSize: 12,
    fontWeight: '600',
  },
  infoBox: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 13,
    lineHeight: 18,
  },
  itemsText: {
    fontSize: 13,
    fontWeight: '500',
  },
  totalCodBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  totalCodLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#059669',
  },
  totalCodValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#059669',
  },
  shareBtn: {
    width: '100%',
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 4,
  },
  shareBtnText: {
    color: '#059669',
    fontSize: 13,
    fontWeight: '600',
  },
  scheduledBanner: {
    borderRadius: 8,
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
  decisionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cancelBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  scheduleBtn: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  confirmBtn: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  decisionBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  cancelBtnText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '700',
  },
  scheduleBtnText: {
    color: '#3b82f6',
    fontSize: 12,
    fontWeight: '700',
  },
});
