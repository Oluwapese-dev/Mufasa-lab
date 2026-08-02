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
      backgroundColor: isDark ? '#1e1b4b' : '#f8f9ff',
      backgroundImage: isDark
        ? 'radial-gradient(at 0% 0%, rgba(99, 102, 241, 0.25) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(5, 150, 105, 0.18) 0px, transparent 50%), radial-gradient(at 50% 100%, rgba(217, 119, 6, 0.12) 0px, transparent 50%), radial-gradient(at 50% 30%, rgba(129, 140, 248, 0.15) 0px, transparent 50%)'
        : 'radial-gradient(at 0% 0%, rgba(99, 102, 241, 0.12) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(5, 150, 105, 0.10) 0px, transparent 50%), radial-gradient(at 50% 100%, rgba(217, 119, 6, 0.07) 0px, transparent 50%), radial-gradient(at 50% 30%, rgba(199, 210, 254, 0.20) 0px, transparent 50%)',
      backgroundAttachment: 'fixed',
      backgroundRepeat: 'no-repeat',
      backgroundSize: 'cover',
    };

    return <View style={webStyle}>{children}</View>;
  }

  // On Native (iOS/Android), render composite layered ambient mesh gradients
  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#1e1b4b' : '#f8f9ff' }]}>
      {/* Background Ambient Mesh Orbs */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Top Left - Vera Indigo Orb */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(99, 102, 241, 0.28)', 'transparent']
              : ['rgba(99, 102, 241, 0.12)', 'transparent']
          }
          style={[styles.gradientOrb, styles.topLeftOrb]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        {/* Top Right - Vera Emerald Trust Orb */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(5, 150, 105, 0.20)', 'transparent']
              : ['rgba(5, 150, 105, 0.10)', 'transparent']
          }
          style={[styles.gradientOrb, styles.topRightOrb]}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
        />

        {/* Center - Vera Indigo Highlight Orb */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(129, 140, 248, 0.18)', 'transparent']
              : ['rgba(199, 210, 254, 0.25)', 'transparent']
          }
          style={[styles.gradientOrb, styles.centerOrb]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />

        {/* Bottom - Vera Amber Escrow Orb */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(217, 119, 6, 0.15)', 'transparent']
              : ['rgba(217, 119, 6, 0.08)', 'transparent']
          }
          style={[styles.gradientOrb, styles.bottomOrb]}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
        />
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
  topRightOrb: {
    top: -height * 0.05,
    right: -width * 0.25,
    width: width * 0.85,
    height: height * 0.4,
  },
  centerOrb: {
    top: height * 0.15,
    left: width * 0.1,
    width: width * 0.8,
    height: height * 0.35,
  },
  bottomOrb: {
    bottom: -height * 0.1,
    left: width * 0.1,
    width: width * 0.8,
    height: height * 0.35,
  },
});
