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
          backgroundColor: theme.headerBackground,
          borderBottomColor: theme.headerBorder,
        },
      ]}
    >
      {/* Left: Brand Logo & Title with Crown */}
      <View style={styles.brandLeft}>
        <Text style={styles.logoEmoji}>🦁</Text>
        <Text
          style={[
            styles.brandTitle,
            { color: theme.text },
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
              backgroundColor: theme.buttonBackground,
              borderColor: theme.buttonBorder,
            },
          ]}
          onPress={onToggleTheme}
          activeOpacity={0.7}
        >
          <Text style={styles.actionIcon}>{isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>

        {/* Notification Bell */}
        <TouchableOpacity
          style={[
            styles.actionBtn,
            {
              backgroundColor: theme.buttonBackground,
              borderColor: theme.buttonBorder,
            },
          ]}
          onPress={() => {}} // TODO: Handle notifications
          activeOpacity={0.7}
        >
          <Text style={styles.actionIcon}>🔔</Text>
          <View style={styles.notificationBadge} />
        </TouchableOpacity>

        {/* Menu Toggle Button */}
        <TouchableOpacity
          style={[
            styles.actionBtn,
            {
              backgroundColor: theme.buttonBackground,
              borderColor: theme.buttonBorder,
            },
          ]}
          onPress={onToggleSidebar}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.menuToggleIcon,
              { color: theme.textSecondary },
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
  notificationBadge: {
    position: 'absolute',
    top: 6,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#a855f7', // purple-500
  },
  menuToggleIcon: {
    fontSize: 18,
    fontWeight: '700',
  },
});
