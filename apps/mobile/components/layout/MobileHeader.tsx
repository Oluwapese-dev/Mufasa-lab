import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { ThemeColors } from '../../lib/theme';

interface MobileHeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen?: boolean;
  theme: ThemeColors;
  onToggleTheme: () => void;
  onNotificationPress?: () => void;
  unreadCount?: number;
  pageTitle?: string;
}

export function MobileHeader({
  onToggleSidebar,
  isSidebarOpen = false,
  theme,
  onToggleTheme,
  onNotificationPress,
  unreadCount = 0,
  pageTitle,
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
      {/* Left: Brand Logo & Title */}
      <View style={styles.brandLeft}>
        <Image 
          source={isDark ? require('../../assets/logo-white.png') : require('../../assets/logo-green.png')} 
          style={styles.logoImage} 
          resizeMode="contain" 
        />
        <Text
          style={[
            styles.brandTitle,
            { color: theme.text },
          ]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {pageTitle ? pageTitle : 'Mufasa Lab'}
        </Text>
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
    gap: 6,
    flex: 1,
  },
  logoImage: {
    width: 48,
    height: 48,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.5,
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
