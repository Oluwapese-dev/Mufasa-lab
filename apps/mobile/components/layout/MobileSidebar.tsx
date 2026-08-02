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
} from 'react-native';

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
}

export function MobileSidebar({
  visible,
  onClose,
  activeItemId,
  onSelectItem,
  profileName = 'Super Admin',
  designation = 'SUPER_ADMIN',
}: MobileSidebarProps) {
  const [selectedCategory, setSelectedCategory] = useState<'dashboard' | 'crm' | 'logistics' | 'products' | 'system'>('crm');

  const currentCategory = SIDEBAR_CATEGORIES.find((c) => c.id === selectedCategory) || SIDEBAR_CATEGORIES[0];

  const handleItemPress = (itemId: string) => {
    onSelectItem(itemId, selectedCategory);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        {/* Tap outside backdrop */}
        <TouchableOpacity style={styles.backdropTouch} onPress={onClose} activeOpacity={1} />

        {/* Sidebar Container */}
        <SafeAreaView style={styles.sidebarContainer}>
          <View style={styles.sidebarContent}>
            {/* 1. PRIMARY NARROW ICON RAIL */}
            <View style={styles.iconRail}>
              {/* Brand Logo */}
              <View style={styles.logoBox}>
                <Text style={{ fontSize: 20 }}>🦁</Text>
              </View>

              {/* Category Icons */}
              <View style={styles.railCategories}>
                {SIDEBAR_CATEGORIES.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[styles.railIconBtn, isActive && styles.railIconBtnActive]}
                      onPress={() => setSelectedCategory(cat.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.railIconText}>{cat.icon}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Close Button at bottom */}
              <TouchableOpacity style={styles.closeRailBtn} onPress={onClose} activeOpacity={0.8}>
                <Text style={{ color: '#ef4444', fontSize: 16, fontWeight: 'bold' }}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* 2. SECONDARY SUB-MENU PANEL */}
            <View style={styles.subMenuPanel}>
              {/* Header */}
              <View style={styles.panelHeader}>
                <View style={styles.headerTitleRow}>
                  <Text style={styles.panelCategoryTitle}>{currentCategory.title}</Text>
                  <Text style={{ fontSize: 13 }}>👑</Text>
                </View>
                <Text style={styles.panelSubtitle}>{currentCategory.subtitle}</Text>
              </View>

              {/* Navigation Items */}
              <ScrollView style={styles.itemsList} showsVerticalScrollIndicator={false}>
                {currentCategory.items.map((item) => {
                  const isActive = activeItemId === item.id;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.navItemBtn, isActive && styles.navItemBtnActive]}
                      onPress={() => handleItemPress(item.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.navItemIcon}>{item.icon}</Text>
                      <Text
                        style={[styles.navItemText, isActive && styles.navItemTextActive]}
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>

                      {item.badge && (
                        <View
                          style={[
                            styles.badgePill,
                            { backgroundColor: item.badgeBg || 'rgba(255,255,255,0.1)' },
                          ]}
                        >
                          <Text style={[styles.badgePillText, { color: item.badgeColor || '#fff' }]}>
                            {item.badge}
                          </Text>
                        </View>
                      )}

                      {isActive && !item.badge && <View style={styles.activeDot} />}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Footer User Profile Card */}
              <View style={styles.profileCard}>
                <View style={styles.profileAvatar}>
                  <Text style={styles.profileAvatarText}>{profileName.charAt(0).toUpperCase()}</Text>
                  <View style={styles.onlineDot} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.profileName} numberOfLines={1}>
                    {profileName}
                  </Text>
                  <Text style={styles.profileRole} numberOfLines={1}>
                    {designation.replace(/_/g, ' ')}
                  </Text>
                </View>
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
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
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
    backgroundColor: '#090d16',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 255, 255, 0.12)',
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 20,
  },
  sidebarContent: {
    flex: 1,
    flexDirection: 'row',
  },
  iconRail: {
    width: 64,
    backgroundColor: '#0d1322',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  logoBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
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
    backgroundColor: 'transparent',
  },
  railIconBtnActive: {
    backgroundColor: '#7c3aed',
    borderWidth: 1,
    borderColor: '#c084fc',
    shadowColor: '#7c3aed',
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
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  subMenuPanel: {
    flex: 1,
    backgroundColor: '#0f172a',
    flexDirection: 'column',
  },
  panelHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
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
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  panelSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
    marginTop: 4,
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
  navItemBtnActive: {
    backgroundColor: 'rgba(124, 58, 237, 0.22)',
    borderLeftWidth: 3.5,
    borderLeftColor: '#a855f7',
  },
  navItemIcon: {
    fontSize: 15,
  },
  navItemText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94a3b8',
    flex: 1,
  },
  navItemTextActive: {
    color: '#ffffff',
    fontWeight: '800',
  },
  badgePill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  badgePillText: {
    fontSize: 9,
    fontWeight: '800',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#a855f7',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    gap: 10,
  },
  profileAvatar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#6366f1',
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
    backgroundColor: '#10b981',
    borderWidth: 1.5,
    borderColor: '#0f172a',
  },
  profileName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  profileRole: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 1,
  },
});
