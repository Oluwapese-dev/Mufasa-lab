import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemeColors } from '../../lib/theme';

interface MobileHeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen?: boolean;
  theme: ThemeColors;
  onToggleTheme: () => void;
  onNotificationPress?: () => void;
  unreadCount?: number;
}

export function MobileHeader({
  onToggleSidebar,
  isSidebarOpen = false,
  theme,
  onToggleTheme,
  onNotificationPress,
  unreadCount = 0,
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
          style={styles.actionBtn}
          onPress={onToggleTheme}
          activeOpacity={0.7}
        >
          <Text style={styles.actionIcon}>{isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>

        {/* Notification Bell */}
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={onNotificationPress}
          activeOpacity={0.7}
        >
          <Text style={styles.actionIcon}>🔔</Text>
          {unreadCount > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={{ color: '#fff', fontSize: 9, fontWeight: 'bold' }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Menu Toggle Button */}
        <TouchableOpacity
          style={styles.actionBtn}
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
    padding: 8,
    position: 'relative',
  },
  actionIcon: {
    fontSize: 20,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  menuToggleIcon: {
    fontSize: 18,
    fontWeight: '700',
  },
});
