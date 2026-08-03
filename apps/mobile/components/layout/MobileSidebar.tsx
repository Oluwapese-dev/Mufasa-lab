import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  SafeAreaView,
  Dimensions,
  Image,
} from 'react-native';
import { ThemeColors, lightTheme, darkTheme } from '../../lib/theme';

const { width } = Dimensions.get('window');

export interface NavItem {
  id: string;
  name: string;
  badge?: string;
  badgeColor?: string;
  badgeBg?: string;
  icon: string;
}

export interface NavCategory {
  id: 'dashboard' | 'crm' | 'logistics' | 'products' | 'system';
  title: string;
  subtitle: string;
  icon: string;
  items: NavItem[];
}

export const SIDEBAR_CATEGORIES: NavCategory[] = [
  {
    id: 'dashboard',
    title: 'WORKSPACE',
    subtitle: 'Main Executive Hub',
    icon: '🏠',
    items: [
      { id: 'overview', name: 'Overview', icon: '📊' },
      { id: 'analytics', name: 'Analytics & Reports', icon: '📈' },
      { id: 'funnels', name: 'Ad ROAS & Funnels', icon: '🎯', badge: 'ROAS', badgeColor: '#34d399', badgeBg: 'rgba(16, 185, 129, 0.15)' },
    ],
  },
  {
    id: 'crm',
    title: 'CRM & SALES',
    subtitle: 'Call Queue & Leads',
    icon: '🎧',
    items: [
      { id: 'call_queue', name: 'Call Center Queue', icon: '📞' },
      { id: 'today_schedule', name: "Today's Scheduled", icon: '📅' },
      { id: 'tomorrow_schedule', name: "Tomorrow's Scheduled", icon: '🗓️' },
      { id: 'abandoned_orders', name: 'Abandoned Orders', icon: '⚠️', badge: 'STALE', badgeColor: '#f87171', badgeBg: 'rgba(239, 68, 68, 0.15)' },
      { id: 'abandoned_carts', name: 'Abandoned Carts', icon: '🛒', badge: 'RECOVER', badgeColor: '#fb923c', badgeBg: 'rgba(249, 115, 22, 0.15)' },
      { id: 'segments', name: 'Customer Segments', icon: '👥', badge: 'RFM', badgeColor: '#fbbf24', badgeBg: 'rgba(245, 158, 11, 0.15)' },
      { id: 'orders', name: 'Order Management', icon: '📦' },
      { id: 'customers', name: 'Customer Database', icon: '👤' },
    ],
  },
  {
    id: 'logistics',
    title: 'FULFILLMENT',
    subtitle: 'Logistics & Stock',
    icon: '🚚',
    items: [
      { id: 'remittances', name: 'COD Remittances', icon: '🛡️', badge: 'HQ', badgeColor: '#c084fc', badgeBg: 'rgba(168, 85, 247, 0.15)' },
      { id: 'driver', name: 'Driver Deliveries', icon: '📍', badge: 'LIVE', badgeColor: '#34d399', badgeBg: 'rgba(16, 185, 129, 0.15)' },
      { id: 'overdue', name: 'Overdue Deliveries', icon: '⏳', badge: 'STUCK', badgeColor: '#f87171', badgeBg: 'rgba(239, 68, 68, 0.15)' },
      { id: 'locations', name: 'Regional Locations', icon: '🧭' },
      { id: 'hub', name: 'Regional Hub (Ops)', icon: '🏢', badge: 'HUB', badgeColor: '#60a5fa', badgeBg: 'rgba(59, 130, 246, 0.15)' },
      { id: 'warehouse', name: 'Warehouse & Stock', icon: '🏬' },
      { id: 'inventory', name: 'Inventory Audit Trail', icon: '📦' },
    ],
  },
  {
    id: 'products',
    title: 'COMMERCE',
    subtitle: 'Products & Pricing',
    icon: '🛍️',
    items: [
      { id: 'products_catalog', name: 'Products Catalog', icon: '🛍️' },
    ],
  },
  {
    id: 'system',
    title: 'ADMINISTRATION',
    subtitle: 'Staff & Settings',
    icon: '🛡️',
    items: [
      { id: 'profile', name: 'My Profile', icon: '👤' },
      { id: 'commissions', name: 'Staff Commissions', icon: '👑', badge: 'BONUS', badgeColor: '#fbbf24', badgeBg: 'rgba(245, 158, 11, 0.15)' },
      { id: 'staff', name: 'Staff & Role Access', icon: '🛡️' },
      { id: 'settings', name: 'System Settings', icon: '⚙️' },
      { id: 'integrations', name: 'WordPress & Funnels', icon: '🌐', badge: 'WP', badgeColor: '#60a5fa', badgeBg: 'rgba(59, 130, 246, 0.15)' },
    ],
  },
];


interface MobileSidebarProps {
  visible: boolean;
  onClose: () => void;
  activeItemId: string;
  onSelectItem: (itemId: string, categoryId: string) => void;
  profileName?: string;
  designation?: string;
  theme?: ThemeColors;
  onLock?: () => void;
  onLogout?: () => void;
}

export function MobileSidebar({
  visible,
  onClose,
  activeItemId,
  onSelectItem,
  profileName = 'Super Admin',
  designation = 'SUPER_ADMIN',
  theme: propTheme,
  onLock,
  onLogout,
}: MobileSidebarProps) {
  const theme = propTheme || darkTheme;
  const isDark = theme.mode !== 'light';
  const [selectedCategory, setSelectedCategory] = useState<'dashboard' | 'crm' | 'logistics' | 'products' | 'system'>('crm');
  
  const filteredCategories = SIDEBAR_CATEGORIES.filter(cat => {
    if (designation === 'CALL_CENTER_AGENT' && (cat.id === 'logistics' || cat.id === 'products')) {
      return false;
    }
    return true;
  });
  
  const currentCategory = filteredCategories.find((c) => c.id === selectedCategory) || filteredCategories[0];

  const handleItemPress = (itemId: string) => {
    onSelectItem(itemId, selectedCategory);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.modalOverlay, { backgroundColor: theme.modalBackdrop }]}>
        {/* Tap outside backdrop */}
        <TouchableOpacity style={styles.backdropTouch} onPress={onClose} activeOpacity={1} />

        {/* Sidebar Container */}
        <SafeAreaView
          style={[
            styles.sidebarContainer,
            {
              backgroundColor: theme.sidebarPanelBg,
              borderRightColor: theme.sidebarBorder,
            },
          ]}
        >
          <View style={styles.sidebarContent}>
            {/* 1. PRIMARY NARROW ICON RAIL */}
            <View
              style={[
                styles.iconRail,
                {
                  backgroundColor: theme.sidebarRailBg,
                  borderRightColor: theme.sidebarBorder,
                },
              ]}
            >
              {/* Brand Logo */}
              <View style={styles.logoBox}>
                <Image 
                  source={isDark ? require('../../assets/logo-white.png') : require('../../assets/logo-green.png')} 
                  style={{ width: 48, height: 48 }} 
                  resizeMode="contain" 
                />
              </View>

              {/* Category Icons */}
              <View style={styles.railCategories}>
                {filteredCategories.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.railIconBtn,
                        isActive && styles.railIconBtnActive,
                        !isDark && !isActive && { backgroundColor: 'transparent' },
                      ]}
                      onPress={() => setSelectedCategory(cat.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.railIconText}>{cat.icon}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Close Button at bottom */}
              <TouchableOpacity
                style={[
                  styles.closeRailBtn,
                  {
                    backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.10)',
                    borderColor: isDark ? 'rgba(239, 68, 68, 0.30)' : 'rgba(239, 68, 68, 0.20)',
                  },
                ]}
                onPress={onClose}
                activeOpacity={0.8}
              >
                <Text style={{ color: '#ef4444', fontSize: 16, fontWeight: 'bold' }}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* 2. SECONDARY SUB-MENU PANEL */}
            <View
              style={[
                styles.subMenuPanel,
                { backgroundColor: theme.sidebarPanelBg },
              ]}
            >
              {/* Header */}
              <View
                style={[
                  styles.panelHeader,
                  {
                    borderBottomColor: theme.sidebarBorder,
                    backgroundColor: theme.innerBoxBg,
                  },
                ]}
              >
                <View style={styles.headerTitleRow}>
                  <Text
                    style={[
                      styles.panelCategoryTitle,
                      { color: theme.textMuted },
                    ]}
                  >
                    {currentCategory.title}
                  </Text>
                  <Text style={{ fontSize: 13 }}>👑</Text>
                </View>
                <Text
                  style={[
                    styles.panelSubtitle,
                    { color: theme.text },
                  ]}
                >
                  {currentCategory.subtitle}
                </Text>
              </View>

              {/* Navigation Items */}
              <ScrollView style={styles.itemsList} showsVerticalScrollIndicator={false}>
                {currentCategory.items.filter(item => {
                  if (item.id === 'customers') {
                     return ['SUPER_ADMIN', 'SALES_MANAGER', 'CALL_CENTER_SUPERVISOR'].includes(designation);
                  }
                  if (designation === 'CALL_CENTER_AGENT' && ['commissions', 'staff', 'settings', 'integrations', 'funnels'].includes(item.id)) {
                     return false;
                  }
                  return true;
                }).map((item) => {
                  const isActive = activeItemId === item.id;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.navItemBtn,
                        isActive && (isDark ? styles.navItemBtnActiveDark : styles.navItemBtnActiveLight),
                      ]}
                      onPress={() => handleItemPress(item.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.navItemIcon}>{item.icon}</Text>
                      <Text
                        style={[
                          styles.navItemText,
                          { color: isDark ? (isActive ? '#ffffff' : theme.sidebarText) : (isActive ? theme.primary : theme.sidebarText) },
                          isActive && { fontWeight: '800' },
                        ]}
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>

                      {item.badge && (
                        <View
                          style={[
                            styles.badgePill,
                            { backgroundColor: item.badgeBg || (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(49,46,129,0.06)') },
                          ]}
                        >
                          <Text style={[styles.badgePillText, { color: item.badgeColor || (isDark ? '#fff' : theme.primary) }]}>
                            {item.badge}
                          </Text>
                        </View>
                      )}

                      {isActive && !item.badge && (
                        <View style={[styles.activeDot, { backgroundColor: isDark ? theme.primary : theme.primary }]} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Bottom Profile Area */}
              <View
                style={[
                  styles.profileSection,
                  {
                    borderTopColor: theme.sidebarBorder,
                  },
                ]}
              >
                <View style={styles.profileAvatar}>
                  <Text style={{ fontSize: 16 }}>👱‍♂️</Text>
                </View>
                <View style={styles.profileMeta}>
                  <Text
                    style={[
                      styles.profileName,
                      { color: theme.text },
                    ]}
                    numberOfLines={1}
                  >
                    {profileName}
                  </Text>
                  <Text
                    style={[
                      styles.profileRole,
                      { color: theme.textMuted },
                    ]}
                    numberOfLines={1}
                  >
                    {designation.replace(/_/g, ' ')}
                  </Text>
                </View>

                {onLock && (
                  <TouchableOpacity style={styles.authBtn} onPress={onLock}>
                    <Text style={{ fontSize: 18 }}>🔒</Text>
                  </TouchableOpacity>
                )}
                {onLogout && (
                  <TouchableOpacity style={styles.authBtn} onPress={onLogout}>
                    <Text style={{ fontSize: 18 }}>🚪</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(11, 28, 48, 0.70)',
    flexDirection: 'row',
  },
  backdropTouch: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  sidebarContainer: {
    width: Math.min(width * 0.88, 340),
    height: '100%',
    borderRightWidth: 1,
    shadowColor: '#312e81',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 20,
  },
  sidebarContent: {
    flex: 1,
    flexDirection: 'row',
  },
  iconRail: {
    width: 64,
    borderRightWidth: 1,
    alignItems: 'center',
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  logoBox: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  railCategories: {
    gap: 12,
    alignItems: 'center',
  },
  railIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  railIconBtnActive: {
    backgroundColor: '#312e81',
    borderWidth: 1,
    borderColor: '#818cf8',
    shadowColor: '#312e81',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  railIconText: {
    fontSize: 18,
  },
  closeRailBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  subMenuPanel: {
    flex: 1,
    flexDirection: 'column',
  },
  panelHeader: {
    padding: 16,
    borderBottomWidth: 1,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  panelCategoryTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  panelSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  itemsList: {
    flex: 1,
    padding: 10,
  },
  navItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 6,
    gap: 10,
  },
  navItemBtnActiveDark: {
    backgroundColor: 'rgba(129, 140, 248, 0.22)',
    borderLeftWidth: 3.5,
    borderLeftColor: '#818cf8',
  },
  navItemBtnActiveLight: {
    backgroundColor: 'rgba(49, 46, 129, 0.10)',
    borderLeftWidth: 3.5,
    borderLeftColor: '#312e81',
  },
  navItemIcon: {
    fontSize: 15,
  },
  navItemText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  badgePill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: 'rgba(199, 210, 254, 0.30)',
  },
  badgePillText: {
    fontSize: 9,
    fontWeight: '800',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#818cf8',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
    gap: 10,
  },
  profileAvatar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#312e81',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  profileAvatarText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13,
  },
  onlineDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#059669',
    borderWidth: 1.5,
    borderColor: '#1e1b4b',
  },
  profileName: {
    fontSize: 12,
    fontWeight: '700',
  },
  profileRole: {
    fontSize: 10,
    marginTop: 1,
  },
  profileSection: {
    padding: 16,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileMeta: {
    flex: 1,
    marginLeft: 12,
  },
  authBtn: {
    padding: 8,
    marginLeft: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
  }
});
