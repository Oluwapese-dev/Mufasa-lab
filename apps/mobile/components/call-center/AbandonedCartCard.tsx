import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { AbandonedCart, formatPhoneWithCountryCode } from '../../lib/api/callCenter';
import { ThemeColors } from '../../lib/theme';
import { GlassCard } from '../ui/GlassCard';

interface AbandonedCartCardProps {
  cart: AbandonedCart;
  onRecover: (cart: AbandonedCart) => void;
  onDiscard?: (cart: AbandonedCart) => void;
  onOpenScripts?: (cart: AbandonedCart) => void;
  onClaim?: (cart: AbandonedCart) => void;
  activeRepId?: string;
  recovering?: boolean;
  theme?: ThemeColors;
}

export function AbandonedCartCard({ cart, onRecover, onDiscard, onOpenScripts, onClaim, activeRepId, recovering, theme }: AbandonedCartCardProps) {
  const isDark = theme?.mode !== 'light';
  const customerName = `${cart.first_name || ''} ${cart.last_name || ''}`.trim() || 'Prospect';
  const phone = cart.phone || '';
  const cleanPhone = formatPhoneWithCountryCode(phone);
  const whatsapp = cart.whatsapp || phone;
  const cleanWhatsapp = formatPhoneWithCountryCode(whatsapp);
  const productName = cart.products?.name || 'Item in cart';
  const totalAmount = (cart.total_amount || 0).toLocaleString();
  
  const isUnassigned = !cart.assigned_call_rep_id;
  const isClaimedByMe = cart.assigned_call_rep_id === activeRepId;

  const handlePhoneCall = () => {
    if (!phone) {
      Alert.alert('No Phone', 'No customer phone number recorded.');
      return;
    }
    Linking.openURL(`tel:${cleanPhone}`).catch(() => {
      Alert.alert('Error', 'Unable to initiate phone call.');
    });
  };

  const handleWhatsAppChat = () => {
    if (!whatsapp && !phone) {
      Alert.alert('No Phone', 'No customer WhatsApp or phone number recorded.');
      return;
    }
    const url = `https://wa.me/${cleanWhatsapp.replace(/[^0-9]/g, '')}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Unable to open WhatsApp.');
    });
  };

  const handleWhatsAppShare = () => {
    const formattedWhatsapp = cleanWhatsapp;
    const itemsText = `${productName}, ${cart.quantity || 1}Qty`;
    const address = cart.address || 'Address not specified';
    const state = cart.state || '';
    const date = new Date(cart.last_active_at || Date.now()).toLocaleDateString('en-GB');

    const message = 
      `Cart #${cart.id.slice(0, 8)}\n` +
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

  return (
    <GlassCard theme={theme} style={styles.cardContainer}>
      {/* Customer Name & Status Header */}
      <View style={[styles.headerRow, { borderBottomColor: theme?.innerBoxBorder || 'rgba(255,255,255,0.1)', borderBottomWidth: 1, paddingBottom: 12, marginBottom: 12 }]}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={[styles.customerName, { color: theme?.text || (isDark ? '#f8fafc' : '#0f172a') }]} numberOfLines={1}>
            {customerName}
          </Text>
          <Text style={[styles.cartIdText, { color: theme?.textMuted || (isDark ? '#94a3b8' : '#64748b') }]}>
            Cart #{cart.id.slice(0, 8)}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <View style={[styles.badge, { backgroundColor: isDark ? 'rgba(234, 179, 8, 0.18)' : 'rgba(234, 179, 8, 0.12)', borderColor: '#eab308' }]}>
            <Text style={[styles.badgeText, { color: isDark ? '#fde047' : '#b45309' }]}>🛒 ABANDONED</Text>
          </View>
          {isUnassigned ? (
            <View style={[styles.badge, { backgroundColor: isDark ? 'rgba(139, 92, 246, 0.18)' : 'rgba(139, 92, 246, 0.12)', borderColor: '#8b5cf6' }]}>
              <Text style={[styles.badgeText, { color: isDark ? '#ddd6fe' : '#6d28d9' }]}>✋ UNASSIGNED</Text>
            </View>
          ) : (
            <View style={[styles.badge, { backgroundColor: isDark ? 'rgba(59, 130, 246, 0.18)' : 'rgba(59, 130, 246, 0.12)', borderColor: '#3b82f6' }]}>
              <Text style={[styles.badgeText, { color: isDark ? '#bfdbfe' : '#1d4ed8' }]}>👤 CLAIMED</Text>
            </View>
          )}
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
          {cart.address ? `${cart.address} (${cart.state || ''})` : (cart.state || 'Unspecified location')}
        </Text>
      </View>

      {/* Cart Item */}
      <View style={[styles.infoBox, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.35)', borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.6)' }]}>
        <Text style={[styles.infoLabel, { color: theme?.text || (isDark ? '#f8fafc' : '#1e293b') }]}>📦 Cart Details:</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
          <Text style={[styles.itemsText, { color: theme?.textMuted || (isDark ? '#94a3b8' : '#64748b'), flex: 1 }]} numberOfLines={1}>
            {cart.quantity || 1}x {productName}
          </Text>
          <Text style={{ fontSize: 13, fontWeight: '700', color: theme?.text || (isDark ? '#f8fafc' : '#1e293b') }}>
            ₦{(cart.total_amount || 0).toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Total Amount Box */}
      <View style={styles.totalCodBox}>
        <Text style={styles.totalCodLabel}>Estimated Total:</Text>
        <Text style={styles.totalCodValue}>₦{totalAmount}</Text>
      </View>

      {/* Share Details via WhatsApp Button */}
      <TouchableOpacity style={styles.shareBtn} onPress={handleWhatsAppShare} activeOpacity={0.8}>
        <Text style={styles.shareBtnText}>💬 Share Details via WhatsApp</Text>
      </TouchableOpacity>

      {/* Action Decision Bar */}
      {isUnassigned ? (
        <View style={{ paddingTop: 12 }}>
          <TouchableOpacity 
            style={[styles.decisionBtn, { backgroundColor: '#8b5cf6', borderColor: '#8b5cf6' }]} 
            onPress={() => onClaim && onClaim(cart)} 
            disabled={recovering} 
            activeOpacity={0.8}
          >
            <Text style={styles.decisionBtnText}>✋ Claim Cart to Call</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8, paddingTop: 12 }}>
          <TouchableOpacity style={[styles.decisionBtn, styles.recoverBtn]} onPress={() => onRecover(cart)} disabled={recovering} activeOpacity={0.8}>
            <Text style={styles.decisionBtnText}>🔄 Convert</Text>
          </TouchableOpacity>

          {onOpenScripts && (
            <TouchableOpacity style={[styles.decisionBtn, { backgroundColor: '#3b82f6', borderColor: '#3b82f6' }]} onPress={() => onOpenScripts(cart)} activeOpacity={0.8}>
              <Text style={styles.decisionBtnText}>📜 Script</Text>
            </TouchableOpacity>
          )}

          {onDiscard && (
            <TouchableOpacity style={[styles.decisionBtn, { backgroundColor: '#ef4444', borderColor: '#ef4444' }]} onPress={() => onDiscard(cart)} activeOpacity={0.8}>
              <Text style={styles.decisionBtnText}>✕ Discard</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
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
    marginBottom: 10,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
  },
  cartIdText: {
    fontSize: 12,
    marginTop: 2,
    fontFamily: 'monospace',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: {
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
  decisionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  recoverBtn: {
    backgroundColor: '#9333ea',
    borderColor: '#9333ea',
  },
  decisionBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
});
