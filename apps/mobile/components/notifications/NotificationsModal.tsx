import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { ThemeColors } from '../../lib/theme';

export interface AlertMessage {
  id: string;
  title: string;
  message: string;
  time: Date;
}

interface NotificationsModalProps {
  visible: boolean;
  onClose: () => void;
  alerts: AlertMessage[];
  theme: ThemeColors;
}

export function NotificationsModal({ visible, onClose, alerts, theme }: NotificationsModalProps) {
  const isDark = theme.mode === 'dark';

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <BlurView
          intensity={Platform.OS === 'ios' ? 40 : 100}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={onClose} />
        
        <View
          style={[
            styles.modalContainer,
            {
              backgroundColor: theme.cardBackground,
              borderColor: theme.cardBorder,
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>🔔 Notifications</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={{ color: theme.textSecondary, fontSize: 16 }}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
            {alerts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={{ color: theme.textMuted, fontSize: 14 }}>No new notifications.</Text>
              </View>
            ) : (
              alerts.map((alert) => (
                <View
                  key={alert.id}
                  style={[
                    styles.alertItem,
                    {
                      backgroundColor: theme.innerBoxBg,
                      borderColor: theme.innerBoxBorder,
                    },
                  ]}
                >
                  <Text style={[styles.alertTitle, { color: theme.text }]}>{alert.title}</Text>
                  <Text style={[styles.alertMessage, { color: theme.textSecondary }]}>
                    {alert.message}
                  </Text>
                  <Text style={[styles.alertTime, { color: theme.textMuted }]}>
                    {alert.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  modalContainer: {
    width: '85%',
    maxHeight: '70%',
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeBtn: {
    padding: 4,
  },
  scrollArea: {
    flexGrow: 0,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  alertItem: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  alertMessage: {
    fontSize: 13,
    marginBottom: 6,
  },
  alertTime: {
    fontSize: 11,
    alignSelf: 'flex-end',
  },
});
