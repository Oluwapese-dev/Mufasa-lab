import React from 'react';
import { StyleSheet, ViewStyle, StyleProp, View, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { ThemeColors } from '../../lib/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  theme?: ThemeColors;
}

export function GlassCard({ children, style, theme }: GlassCardProps) {
  const isDark = theme?.mode !== 'light';

  const bgColor = isDark ? 'rgba(10, 15, 30, 0.85)' : 'rgba(255, 255, 255, 0.92)';
  const borderColor = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.8)';

  if (Platform.OS === 'android') {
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
        {children}
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <BlurView
        intensity={85}
        tint={isDark ? 'dark' : 'light'}
        style={[
          StyleSheet.absoluteFill,
          styles.blurBackground,
          {
            backgroundColor: isDark ? 'rgba(10, 15, 30, 0.15)' : 'rgba(255, 255, 255, 0.25)',
            borderColor,
          }
        ]}
      />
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
  blurBackground: {
    borderWidth: 1.5,
    borderRadius: 18,
  },
  content: {
    padding: 16,
  }
});
