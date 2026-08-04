import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Platform, Animated } from 'react-native';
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
  onAlertClick?: (alert: AlertMessage) => void;
  onClearAll?: () => void;
  onTestSound?: () => void;
}

export function NotificationsModal({ visible, onClose, alerts, theme, onAlertClick, onClearAll, onTestSound }: NotificationsModalProps) {
  const isDark = theme.mode === 'dark';
  
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const handleClearAll = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 50,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start(() => {
      if (onClearAll) onClearAll();
      // reset animations for next time
      fadeAnim.setValue(1);
      slideAnim.setValue(0);
    });
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        {Platform.OS === 'ios' ? (
          <BlurView intensity={40} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: isDark ? 'rgba(5, 8, 20, 0.85)' : 'rgba(11, 28, 48, 0.75)' }]} />
        )}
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
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <TouchableOpacity onPress={onTestSound} activeOpacity={0.7}>
                <Text style={{ color: '#a855f7', fontSize: 12, fontWeight: 'bold' }}>Test Sound</Text>
              </TouchableOpacity>
              {alerts.length > 0 && (
                <TouchableOpacity onPress={handleClearAll} activeOpacity={0.7}>
                  <Text style={{ color: '#EF4444', fontSize: 12, fontWeight: 'bold' }}>Clear All</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Text style={{ color: theme.textSecondary, fontSize: 16 }}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
            {alerts.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={{ color: theme.textMuted, fontSize: 14 }}>No new notifications.</Text>
              </View>
            ) : (
              <Animated.View style={{ opacity: fadeAnim, transform: [{ translateX: slideAnim }] }}>
                {alerts.map((alert) => (
                  <TouchableOpacity
                  key={alert.id}
                  onPress={() => onAlertClick && onAlertClick(alert)}
                  style={[
                    styles.alertItem,
                    {
                      backgroundColor: theme.innerBoxBg,
                      borderColor: theme.innerBoxBorder,
                    },
                  ]}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.alertTitle, { color: theme.text }]}>{alert.title}</Text>
                  <Text style={[styles.alertMessage, { color: theme.textSecondary }]}>
                    {alert.message}
                  </Text>
                  <Text style={[styles.alertTime, { color: theme.textMuted }]}>
                    {alert.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </TouchableOpacity>
                ))}
              </Animated.View>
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
    backgroundColor: 'transparent', // No dark background for dropdown style
  },
  modalContainer: {
    position: 'absolute',
    top: 60, // Just below the header
    right: 16, // Align with the right edge
    width: 300, // Fixed width for dropdown
    maxHeight: '60%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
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
