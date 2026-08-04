import React from 'react';
import { StyleSheet, ViewStyle, StyleProp, View } from 'react-native';
import { ThemeColors } from '../../lib/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  theme?: ThemeColors;
}

export function GlassCard({ children, style, theme }: GlassCardProps) {
  const isDark = theme?.mode !== 'light';
  const bgColor = isDark ? 'rgba(10, 15, 30, 0.95)' : 'rgba(255, 255, 255, 0.95)';
  const borderColor = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.8)';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: bgColor,
          borderColor,
          borderWidth: 1.5,
        },
        style,
      ]}
    >
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 18,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 3,
  },
  content: {
    padding: 16,
  }
});
