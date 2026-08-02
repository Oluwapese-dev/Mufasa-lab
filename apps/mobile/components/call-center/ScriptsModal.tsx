import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { GlassModal } from '../ui/GlassModal';
import { CallLeadOrder, AbandonedCart, formatPhoneWithCountryCode } from '../../lib/api/callCenter';
import { ThemeColors } from '../../lib/theme';

interface ScriptsModalProps {
  visible: boolean;
  onClose: () => void;
  selectedOrder?: CallLeadOrder | null;
  selectedCart?: AbandonedCart | null;
  theme?: ThemeColors;
}

export function ScriptsModal({ visible, onClose, selectedOrder, selectedCart, theme }: ScriptsModalProps) {
  const isDark = theme?.mode !== 'light';
  const [activeTab, setActiveTab] = useState<'pitch' | 'objections' | 'closing'>('pitch');

  const customerName = selectedOrder?.customers?.first_name || selectedCart?.first_name || 'Customer';
  const productName = selectedOrder?.order_items?.[0]?.product_name || selectedCart?.products?.name || 'your ordered item';
  const address = selectedOrder?.shipping_address || selectedCart?.address || 'your delivery address';
  const totalAmount = (selectedOrder?.total_amount || selectedCart?.total_amount || 0).toLocaleString();

  const handleSendViaWhatsApp = (message: string) => {
    const phone = selectedOrder?.customers?.phone || selectedCart?.phone;
    if (!phone) {
      Alert.alert('No Phone', 'No customer phone number available.');
      return;
    }
    const cleanPhone = formatPhoneWithCountryCode(phone);
    const url = `https://wa.me/${cleanPhone.replace('+', '')}?text=${encodeURIComponent(message)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Could not open WhatsApp.');
    });
  };

  const scripts = {
    pitch: [
      {
        title: '📞 Opening Call Confirmation',
        content: `Good day ${customerName}! My name is calling from Mufasa Lab regarding your order for ${productName} (₦${totalAmount}). We are preparing the dispatch to ${address}. Is today good to dispatch so our driver reaches you tomorrow?`,
      },
      {
        title: '💬 WhatsApp Initial Greeting',
        content: `Hello ${customerName}, thanks for choosing Mufasa Lab! 🌟\n\nWe received your order for *${productName}* (Total: ₦${totalAmount}).\n\nKindly reply *YES* to confirm dispatch to *${address}*. Payment is on delivery! 🚚`,
      },
    ],
    objections: [
      {
        title: '🛡️ "Is Payment on Delivery (POD) Allowed?"',
        content: `Yes, 100%! You only pay our authorized delivery partner when your package is physically delivered to your doorstep. No advance payment required.`,
      },
      {
        title: '⏱️ "When Will I Receive It?"',
        content: `For Lagos & Abuja, delivery is within 24 to 48 hours. For all other states, our regional hub delivers within 2 to 3 days right to your address.`,
      },
      {
        title: '💎 "Why Should I Trust The Quality?"',
        content: `Our products undergo strict quality checks at our central warehouse and include a replacement warranty. You can inspect the seal upon delivery before payment.`,
      },
    ],
    closing: [
      {
        title: '🗓️ Reschedule Callback',
        content: `I completely understand, ${customerName}. What day this week or month works best for you so I can reserve your promotional discount and dispatch on that date?`,
      },
      {
        title: '✅ Final Confirmation & Address Check',
        content: `Great! I have confirmed your order for ${productName} to ${address}. Our delivery driver will call you prior to arrival. Thank you for shopping with Mufasa Lab!`,
      },
    ],
  };

  return (
    <GlassModal visible={visible} onClose={onClose} title="📚 Interactive Call Scripts" theme={theme}>
      <View
        style={[
          styles.tabContainer,
          {
            backgroundColor: theme?.innerBoxBg || (isDark ? 'rgba(23, 21, 58, 0.70)' : 'rgba(238, 242, 255, 0.80)'),
            borderColor: theme?.innerBoxBorder || (isDark ? 'rgba(199, 210, 254, 0.14)' : 'rgba(199, 210, 254, 0.60)'),
          },
        ]}
      >
        {(['pitch', 'objections', 'closing'] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tabBtn,
                isActive && { backgroundColor: theme?.primary || (isDark ? '#818cf8' : '#312e81') },
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: isActive ? '#ffffff' : theme?.textSecondary || (isDark ? '#c7d2fe' : '#312e81') },
                ]}
              >
                {tab.toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.scriptsList}>
        {scripts[activeTab].map((item, idx) => (
          <View
            key={idx}
            style={[
              styles.scriptCard,
              {
                backgroundColor: theme?.innerBoxBg || (isDark ? 'rgba(23, 21, 58, 0.70)' : 'rgba(238, 242, 255, 0.80)'),
                borderColor: theme?.innerBoxBorder || (isDark ? 'rgba(199, 210, 254, 0.14)' : 'rgba(199, 210, 254, 0.60)'),
              },
            ]}
          >
            <Text
              style={[
                styles.scriptTitle,
                { color: isDark ? '#a5b4fc' : '#312e81' },
              ]}
            >
              {item.title}
            </Text>
            <Text
              style={[
                styles.scriptContent,
                { color: theme?.text || (isDark ? '#f8f9ff' : '#0b1c30') },
              ]}
            >
              {item.content}
            </Text>
            {selectedOrder && (
              <TouchableOpacity
                style={[styles.sendWhatsAppBtn, { backgroundColor: theme?.secondary || '#059669' }]}
                onPress={() => handleSendViaWhatsApp(item.content)}
              >
                <Text style={styles.sendWhatsAppText}>💬 Send via WhatsApp</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>
    </GlassModal>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '700',
  },
  scriptsList: {
    gap: 12,
  },
  scriptCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  scriptTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  scriptContent: {
    fontSize: 13,
    lineHeight: 19,
  },
  sendWhatsAppBtn: {
    marginTop: 10,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  sendWhatsAppText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
});
