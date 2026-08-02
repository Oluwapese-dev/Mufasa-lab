import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { AbandonedCart, formatPhoneWithCountryCode } from '../../lib/api/callCenter';
import { ThemeColors } from '../../lib/theme';

interface AbandonedCartCardProps {
  cart: AbandonedCart;
  onRecover: (cart: AbandonedCart) => void;
  recovering: boolean;
  theme?: ThemeColors;
}

export function AbandonedCartCard({ cart, onRecover, recovering, theme }: AbandonedCartCardProps) {
  const isDark = theme?.mode !== 'light';
  const customerName = `${cart.first_name || ''} ${cart.last_name || ''}`.trim() || 'Prospect';
  const phone = cart.phone || '';
  const cleanPhone = formatPhoneWithCountryCode(phone);
  const productName = cart.products?.name || 'Item in cart';
  const totalAmount = (cart.total_amount || 0).toLocaleString();

  const handlePhoneCall = () => {
    if (!phone) {
      Alert.alert('No Phone', 'No customer phone number recorded.');
      return;
    }
    Linking.openURL(`tel:${cleanPhone}`).catch(() => {
      Alert.alert('Error', 'Unable to initiate phone call.');
    });
  };

  const handleWhatsApp = () => {
    if (!phone) {
      Alert.alert('No Phone', 'No customer phone number recorded.');
      return;
    }
    const message = `Hello ${customerName}! 👋 We noticed you started an order for *${productName}* on Mufasa Lab.\n\nWould you like us to dispatch it to *${cart.address || cart.state || 'your address'}*? Payment is strictly on delivery! 🚚`;
    const url = `https://wa.me/${cleanPhone.replace('+', '')}?text=${encodeURIComponent(message)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Unable to open WhatsApp.');
    });
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme?.cardBackground || (isDark ? 'rgba(15, 23, 42, 0.8)' : 'rgba(255, 255, 255, 0.85)'),
          borderColor: isDark ? 'rgba(234, 179, 8, 0.25)' : 'rgba(234, 179, 8, 0.35)',
          shadowColor: theme?.cardShadow || (isDark ? '#000' : 'rgba(31, 38, 135, 0.08)'),
        },
      ]}
    >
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
            {phone || 'No phone number'}
          </Text>
        </View>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: isDark ? 'rgba(234, 179, 8, 0.18)' : 'rgba(234, 179, 8, 0.12)',
              borderColor: '#eab308',
            },
          ]}
        >
          <Text style={[styles.badgeText, { color: isDark ? '#fde047' : '#b45309' }]}>🛒 ABANDONED CART</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Text style={[styles.infoLabel, { color: theme?.textMuted || (isDark ? '#64748b' : '#94a3b8') }]}>📍 State / Address:</Text>
        <Text
          style={[
            styles.infoValue,
            { color: theme?.textSecondary || (isDark ? '#cbd5e1' : '#334155') },
          ]}
          numberOfLines={2}
        >
          {cart.address ? `${cart.address} (${cart.state || ''})` : (cart.state || 'Unspecified location')}
        </Text>
      </View>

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
          <Text style={[styles.itemsLabel, { color: theme?.textMuted || (isDark ? '#94a3b8' : '#64748b') }]}>Cart Item:</Text>
          <Text
            style={[
              styles.itemsText,
              { color: isDark ? '#fef08a' : '#78350f' },
            ]}
            numberOfLines={1}
          >
            • {cart.quantity || 1}x {productName}
          </Text>
        </View>
        <View style={styles.priceContainer}>
          <Text style={[styles.priceLabel, { color: theme?.textMuted || (isDark ? '#94a3b8' : '#64748b') }]}>Estimated Total</Text>
          <Text style={[styles.priceValue, { color: isDark ? '#4ade80' : '#059669' }]}>₦{totalAmount}</Text>
        </View>
      </View>

      <View
        style={[
          styles.actionsRow,
          {
            borderTopColor: theme?.cardBorder || (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(226, 232, 240, 0.80)'),
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.actionBtn, styles.callBtn]}
          onPress={handlePhoneCall}
          activeOpacity={0.8}
        >
          <Text style={styles.btnText}>📞 Call</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.whatsappBtn]}
          onPress={handleWhatsApp}
          activeOpacity={0.8}
        >
          <Text style={styles.btnText}>💬 WhatsApp</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.recoverBtn]}
          onPress={() => onRecover(cart)}
          disabled={recovering}
          activeOpacity={0.8}
        >
          <Text style={styles.btnText}>🔄 Convert to Order</Text>
        </TouchableOpacity>
      </View>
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
  badge: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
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
    fontWeight: '600',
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
  actionsRow: {
    flexDirection: 'row',
    gap: 6,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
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
  recoverBtn: {
    backgroundColor: '#9333ea',
    flex: 1.4,
  },
  btnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
});
