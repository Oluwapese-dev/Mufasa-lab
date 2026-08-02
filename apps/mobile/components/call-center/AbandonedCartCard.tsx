import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { AbandonedCart, formatPhoneWithCountryCode } from '../../lib/api/callCenter';

interface AbandonedCartCardProps {
  cart: AbandonedCart;
  onRecover: (cart: AbandonedCart) => void;
  recovering: boolean;
}

export function AbandonedCartCard({ cart, onRecover, recovering }: AbandonedCartCardProps) {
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
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.customerName} numberOfLines={1}>{customerName}</Text>
          <Text style={styles.phoneText}>{phone || 'No phone number'}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>🛒 ABANDONED CART</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>📍 State / Address:</Text>
        <Text style={styles.infoValue} numberOfLines={2}>
          {cart.address ? `${cart.address} (${cart.state || ''})` : (cart.state || 'Unspecified location')}
        </Text>
      </View>

      <View style={styles.itemsBox}>
        <View style={{ flex: 1 }}>
          <Text style={styles.itemsLabel}>Cart Item:</Text>
          <Text style={styles.itemsText} numberOfLines={1}>
            • {cart.quantity || 1}x {productName}
          </Text>
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Estimated Total</Text>
          <Text style={styles.priceValue}>₦{totalAmount}</Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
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
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(234, 179, 8, 0.25)',
    padding: 16,
    marginBottom: 14,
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
  badge: {
    backgroundColor: 'rgba(234, 179, 8, 0.18)',
    borderColor: '#eab308',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: '#fde047',
    fontSize: 10,
    fontWeight: '800',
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
    fontWeight: '600',
    color: '#fef08a',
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
  actionsRow: {
    flexDirection: 'row',
    gap: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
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
