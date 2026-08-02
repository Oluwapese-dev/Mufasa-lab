import React from 'react';
import { View, StyleSheet, Platform, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemeColors } from '../../lib/theme';

const { width, height } = Dimensions.get('window');

interface VeraBackgroundProps {
  theme: ThemeColors;
  children: React.ReactNode;
}

export function VeraBackground({ theme, children }: VeraBackgroundProps) {
  const isDark = theme.mode === 'dark';

  // On Web, apply the exact fixed CSS radial-gradient mesh from vera.ng
  if (Platform.OS === 'web') {
    const webStyle: any = {
      flex: 1,
      minHeight: '100vh',
      backgroundColor: isDark ? '#030712' : '#f8fafc',
      backgroundImage: isDark
        ? 'radial-gradient(at 0% 0%, rgba(124, 58, 237, 0.18) 0px, transparent 50%), radial-gradient(at 50% 0%, rgba(59, 130, 246, 0.15) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(236, 72, 153, 0.15) 0px, transparent 50%), radial-gradient(at 50% 100%, rgba(16, 185, 129, 0.1) 0px, transparent 50%)'
        : 'radial-gradient(at 0% 0%, rgba(124, 58, 237, 0.08) 0px, transparent 50%), radial-gradient(at 50% 0%, rgba(59, 130, 246, 0.06) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(236, 72, 153, 0.08) 0px, transparent 50%)',
      backgroundAttachment: 'fixed',
      backgroundRepeat: 'no-repeat',
      backgroundSize: 'cover',
    };

    return <View style={webStyle}>{children}</View>;
  }

  // On Native (iOS/Android), render composite layered ambient mesh gradients
  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#030712' : '#f8fafc' }]}>
      {/* Background Ambient Mesh Orbs */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Top Left - Purple Orb */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(124, 58, 237, 0.25)', 'transparent']
              : ['rgba(124, 58, 237, 0.12)', 'transparent']
          }
          style={[styles.gradientOrb, styles.topLeftOrb]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        {/* Top Center - Blue Orb */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(59, 130, 246, 0.20)', 'transparent']
              : ['rgba(59, 130, 246, 0.08)', 'transparent']
          }
          style={[styles.gradientOrb, styles.topCenterOrb]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />

        {/* Top Right - Pink Orb */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(236, 72, 153, 0.20)', 'transparent']
              : ['rgba(236, 72, 153, 0.10)', 'transparent']
          }
          style={[styles.gradientOrb, styles.topRightOrb]}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
        />

        {/* Bottom Center - Emerald Orb (Dark Mode only) */}
        {isDark && (
          <LinearGradient
            colors={['rgba(16, 185, 129, 0.15)', 'transparent']}
            style={[styles.gradientOrb, styles.bottomCenterOrb]}
            start={{ x: 0.5, y: 1 }}
            end={{ x: 0.5, y: 0 }}
          />
        )}
      </View>

      {/* Actual App Views Content */}
      <View style={styles.contentLayer}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentLayer: {
    flex: 1,
  },
  gradientOrb: {
    position: 'absolute',
    borderRadius: 9999,
  },
  topLeftOrb: {
    top: -height * 0.1,
    left: -width * 0.2,
    width: width * 0.9,
    height: height * 0.45,
  },
  topCenterOrb: {
    width: height * 0.5,
    height: height * 0.5,
    top: 0,
    left: width * 0.25,
  },
  topRightOrb: {
    width: width * 0.6,
    height: width * 0.6,
    top: 0,
    right: 0,
  },
  bottomCenterOrb: {
    width: width,
    height: height * 0.4,
    height: height * 0.35,
  },
});
