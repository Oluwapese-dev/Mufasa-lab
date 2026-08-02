import React from 'react';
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
  profileName = 'Super Admin',
  designation = 'SUPER_ADMIN',
  activeTitle,
}: MobileHeaderProps) {
  return (
    <View style={styles.header}>
      {/* Left: Brand & Menu Trigger */}
      <View style={styles.leftSection}>
        <TouchableOpacity
          style={styles.menuBtn}
          onPress={onToggleSidebar}
          activeOpacity={0.7}
        >
          <Text style={styles.menuIcon}>{isSidebarOpen ? '✕' : '☰'}</Text>
        </TouchableOpacity>

        <View style={styles.brandContainer}>
          <View style={styles.logoBadge}>
            <Text style={{ fontSize: 18 }}>🦁</Text>
          </View>
          <View>
            <View style={styles.brandTitleRow}>
              <Text style={styles.brandTitle}>Mufasa Lab</Text>
              <Text style={styles.crownIcon}>👑</Text>
            </View>
            <Text style={styles.activePageSubtitle} numberOfLines={1}>
              {activeTitle || 'Enterprise Hub'}
            </Text>
          </View>
        </View>
      </View>

      {/* Right: VERA ONLINE, Bell & Profile Avatar */}
      <View style={styles.rightSection}>
        {/* VERA ONLINE LIVE BADGE */}
        <View style={styles.veraBadge}>
          <View style={styles.pulsingDot} />
          <Text style={styles.veraText}>VERA ONLINE</Text>
        </View>

        {/* Bell Notification */}
        <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
          <Text style={{ fontSize: 14 }}>🔔</Text>
          <View style={styles.notificationDot} />
        </TouchableOpacity>

        {/* User Profile Avatar with Initials */}
        <TouchableOpacity
          style={styles.profileAvatar}
          onPress={onToggleSidebar}
          activeOpacity={0.8}
        >
          <Text style={styles.avatarInitial}>
            {profileName.charAt(0).toUpperCase()}
          </Text>
          <View style={styles.onlineBadge} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 70,
    paddingTop: 24,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(9, 13, 22, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  menuBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIcon: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(124, 58, 237, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  brandTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.3,
  },
  crownIcon: {
    fontSize: 12,
  },
  activePageSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#a855f7',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  veraBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 5,
  },
  pulsingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34d399',
  },
  veraText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#34d399',
    letterSpacing: 0.4,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#a855f7',
  },
  profileAvatar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#7c3aed',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  avatarInitial: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 13,
  },
  onlineBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
    borderWidth: 1.5,
    borderColor: '#090d16',
  },
});
