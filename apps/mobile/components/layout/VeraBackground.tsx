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

  // On Web, apply the exact fixed CSS radial-gradient mesh from vera.ng sky blue theme
  if (Platform.OS === 'web') {
    const webStyle: any = {
      flex: 1,
      minHeight: '100vh',
      backgroundColor: isDark ? '#1e1b4b' : '#f8fafc',
      backgroundImage: isDark
        ? 'radial-gradient(at 0% 0%, rgba(46, 40, 90, 0.4) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(49, 46, 129, 0.4) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(46, 40, 90, 0.4) 0px, transparent 50%), radial-gradient(at 0% 100%, rgba(23, 21, 58, 0.6) 0px, transparent 50%)'
        : 'radial-gradient(at 0% 0%, rgba(224, 231, 255, 0.6) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(165, 180, 252, 0.3) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(199, 210, 254, 0.3) 0px, transparent 50%), radial-gradient(at 0% 100%, rgba(238, 242, 255, 0.8) 0px, transparent 50%)',
      backgroundAttachment: 'fixed',
      backgroundRepeat: 'no-repeat',
      backgroundSize: 'cover',
    };

    return <View style={webStyle}>{children}</View>;
  }

  // On Native (iOS/Android), render composite layered ambient mesh gradients
  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#1e1b4b' : '#f8fafc' }]}>
      {/* Background Ambient Mesh Orbs */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Top Left */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(46, 40, 90, 0.45)', 'transparent']
              : ['rgba(224, 231, 255, 0.65)', 'transparent']
          }
          style={[styles.gradientOrb, styles.topLeftOrb]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />

        {/* Top Right */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(49, 46, 129, 0.45)', 'transparent']
              : ['rgba(165, 180, 252, 0.40)', 'transparent']
          }
          style={[styles.gradientOrb, styles.topRightOrb]}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
        />

        {/* Bottom Right */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(46, 40, 90, 0.45)', 'transparent']
              : ['rgba(199, 210, 254, 0.35)', 'transparent']
          }
          style={[styles.gradientOrb, styles.bottomRightOrb, { position: 'absolute', bottom: -100, right: -50, width: width * 1.2, height: width * 1.2, borderRadius: width }]}
          start={{ x: 1, y: 1 }}
          end={{ x: 0, y: 0 }}
        />

        {/* Bottom Left */}
        <LinearGradient
          colors={
            isDark
              ? ['rgba(23, 21, 58, 0.6)', 'transparent']
              : ['rgba(238, 242, 255, 0.85)', 'transparent']
          }
          style={[styles.gradientOrb, styles.bottomLeftOrb, { position: 'absolute', bottom: -100, left: -50, width: width * 1.2, height: width * 1.2, borderRadius: width }]}
          start={{ x: 0, y: 1 }}
          end={{ x: 1, y: 0 }}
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
