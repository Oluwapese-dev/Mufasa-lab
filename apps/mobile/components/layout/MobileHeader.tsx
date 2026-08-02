import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemeColors } from '../../lib/theme';

interface MobileHeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen?: boolean;
  theme: ThemeColors;
  onToggleTheme: () => void;
}

export function MobileHeader({
  onToggleSidebar,
  isSidebarOpen = false,
  theme,
  onToggleTheme,
}: MobileHeaderProps) {
  const isDark = theme.mode === 'dark';

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: isDark ? 'rgba(3, 7, 18, 0.92)' : 'rgba(255, 255, 255, 0.95)',
          borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(226, 232, 240, 0.9)',
        },
      ]}
    >
      {/* Left: Brand Logo & Title with Crown */}
      <View style={styles.brandLeft}>
        <Text style={styles.logoEmoji}>🦁</Text>
        <Text
          style={[
            styles.brandTitle,
            { color: isDark ? '#ffffff' : '#0f172a' },
          ]}
        >
          Mufasa Lab
        </Text>
        <Text style={styles.crownEmoji}>👑</Text>
      </View>

      {/* Right: Theme Toggle & Mobile Menu Trigger Button */}
      <View style={styles.actionsRight}>
        {/* Theme Toggle (Sun in Dark Mode, Moon in Light Mode) */}
        <TouchableOpacity
          style={[
            styles.actionBtn,
            {
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(241, 245, 249, 0.9)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(203, 213, 225, 0.9)',
            },
          ]}
          onPress={onToggleTheme}
          activeOpacity={0.7}
        >
          <Text style={styles.actionIcon}>{isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>

        {/* Menu Toggle Button */}
        <TouchableOpacity
          style={[
            styles.actionBtn,
            {
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(241, 245, 249, 0.9)',
              borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(203, 213, 225, 0.9)',
            },
          ]}
          onPress={onToggleSidebar}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.menuToggleIcon,
              { color: isDark ? '#cbd5e1' : '#334155' },
            ]}
          >
            {isSidebarOpen ? '✕' : '☰'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 64,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoEmoji: {
    fontSize: 20,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  crownEmoji: {
    fontSize: 14,
  },
  actionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 15,
  },
  menuToggleIcon: {
    fontSize: 18,
    fontWeight: '700',
  },
});
