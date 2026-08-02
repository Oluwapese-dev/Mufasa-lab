import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { GlassModal } from '../ui/GlassModal';
import { CallLeadOrder, formatPhoneWithCountryCode } from '../../lib/api/callCenter';

interface ScriptsModalProps {
  visible: boolean;
  onClose: () => void;
  selectedOrder?: CallLeadOrder | null;
}

export function ScriptsModal({ visible, onClose, selectedOrder }: ScriptsModalProps) {
  const [activeTab, setActiveTab] = useState<'pitch' | 'objections' | 'closing'>('pitch');

  const customerName = selectedOrder?.customers?.first_name || 'Customer';
  const productName = selectedOrder?.order_items?.[0]?.product_name || 'your ordered item';
  const address = selectedOrder?.shipping_address || 'your delivery address';
  const totalAmount = (selectedOrder?.total_amount || 0).toLocaleString();

  const handleSendViaWhatsApp = (message: string) => {
    if (!selectedOrder?.customers?.phone) {
      Alert.alert('No Phone', 'No customer phone number available.');
      return;
    }
    const cleanPhone = formatPhoneWithCountryCode(selectedOrder.customers.phone);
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
    <GlassModal visible={visible} onClose={onClose} title="📚 Interactive Call Scripts">
      <View style={styles.tabContainer}>
        {(['pitch', 'objections', 'closing'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.scriptsList}>
        {scripts[activeTab].map((item, idx) => (
          <View key={idx} style={styles.scriptCard}>
            <Text style={styles.scriptTitle}>{item.title}</Text>
            <Text style={styles.scriptContent}>{item.content}</Text>
            {selectedOrder && (
              <TouchableOpacity
                style={styles.sendWhatsAppBtn}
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
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabBtnActive: {
    backgroundColor: '#7c3aed',
  },
  tabText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  scriptsList: {
    gap: 12,
  },
  scriptCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    padding: 14,
    marginBottom: 10,
  },
  scriptTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#38bdf8',
    marginBottom: 6,
  },
  scriptContent: {
    fontSize: 13,
    lineHeight: 19,
    color: '#e2e8f0',
  },
  sendWhatsAppBtn: {
    marginTop: 10,
    backgroundColor: '#059669',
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
