import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface MobileHeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen?: boolean;
  profileName?: string;
  designation?: string;
  activeTitle?: string;
}

export function MobileHeader({
  onToggleSidebar,
  isSidebarOpen = false,
}: MobileHeaderProps) {
  const [isDarkMode, setIsDarkMode] = useState(true);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  return (
    <View style={styles.header}>
      {/* Left: Brand Logo & Title with Crown */}
      <View style={styles.brandLeft}>
        <Text style={styles.logoEmoji}>🦁</Text>
        <Text style={styles.brandTitle}>Mufasa Lab</Text>
        <Text style={styles.crownEmoji}>👑</Text>
      </View>

      {/* Right: Theme Toggle & Mobile Menu Trigger Button */}
      <View style={styles.actionsRight}>
        {/* Theme Toggle */}
        <TouchableOpacity
          style={styles.themeToggleBtn}
          onPress={toggleTheme}
          activeOpacity={0.7}
        >
          <Text style={styles.themeIcon}>{isDarkMode ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>

        {/* Menu Toggle Button */}
        <TouchableOpacity
          style={styles.menuToggleBtn}
          onPress={onToggleSidebar}
          activeOpacity={0.7}
        >
          <Text style={styles.menuToggleIcon}>{isSidebarOpen ? '✕' : '☰'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 64,
    backgroundColor: '#090d16',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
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
    color: '#ffffff',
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
  themeToggleBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeIcon: {
    fontSize: 15,
  },
  menuToggleBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuToggleIcon: {
    color: '#cbd5e1',
    fontSize: 18,
    fontWeight: '700',
  },
});
