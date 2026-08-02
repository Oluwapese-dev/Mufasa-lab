import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { ThemeColors } from '../../lib/theme';

interface GlassModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  theme?: ThemeColors;
  children: React.ReactNode;
}

export function GlassModal({ visible, onClose, title, theme, children }: GlassModalProps) {
  if (!visible) return null;

  const isDark = theme?.mode !== 'light';

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View
          style={[
            styles.backdrop,
            { backgroundColor: theme?.modalBackdrop || (isDark ? 'rgba(10, 5, 20, 0.82)' : 'rgba(11, 28, 48, 0.50)') },
          ]}
        >
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.container}
            >
              <View
                style={[
                  styles.glassPanel,
                  {
                    backgroundColor: theme?.modalPanelBg || (isDark ? 'rgba(35, 31, 80, 0.96)' : 'rgba(255, 255, 255, 0.96)'),
                    borderColor: theme?.modalPanelBorder || (isDark ? 'rgba(199, 210, 254, 0.24)' : 'rgba(199, 210, 254, 0.80)'),
                    shadowColor: isDark ? '#1e1b4b' : '#312e81',
                  },
                ]}
              >
                {/* Header */}
                <View
                  style={[
                    styles.header,
                    {
                      borderBottomColor: theme?.innerBoxBorder || (isDark ? 'rgba(199, 210, 254, 0.14)' : 'rgba(199, 210, 254, 0.60)'),
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.title,
                      { color: theme?.text || (isDark ? '#f8f9ff' : '#0b1c30') },
                    ]}
                  >
                    {title || ''}
                  </Text>
                  <TouchableOpacity
                    onPress={onClose}
                    style={[
                      styles.closeBtn,
                      {
                        backgroundColor: theme?.buttonBackground || (isDark ? 'rgba(199, 210, 254, 0.14)' : 'rgba(224, 231, 255, 0.85)'),
                        borderColor: theme?.buttonBorder || (isDark ? 'rgba(199, 210, 254, 0.22)' : 'rgba(199, 210, 254, 0.80)'),
                      },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.closeBtnText,
                        { color: theme?.textSecondary || (isDark ? '#c7d2fe' : '#312e81') },
                      ]}
                    >
                      ✕
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Content */}
                <ScrollView 
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.contentContainer}
                >
                  {children}
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  container: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
  },
  glassPanel: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 20,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  contentContainer: {
    paddingBottom: 8,
  },
});
