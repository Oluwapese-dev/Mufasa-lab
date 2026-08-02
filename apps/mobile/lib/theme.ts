export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  mode: ThemeMode;
  background: string;
  headerBackground: string;
  headerBorder: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  cardBackground: string;
  cardBorder: string;
  cardShadow: string;
  innerBoxBg: string;
  innerBoxBorder: string;
  inputBackground: string;
  inputBorder: string;
  inputText: string;
  buttonBackground: string;
  buttonBorder: string;
  buttonText: string;
  sidebarRailBg: string;
  sidebarPanelBg: string;
  sidebarBorder: string;
  sidebarText: string;
  sidebarTextActive: string;
  activeItemBg: string;
  primary: string;
  primaryLight: string;
  accent: string;
  secondary: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
  modalBackdrop: string;
  modalPanelBg: string;
  modalPanelBorder: string;
}

// vera.ng Light Mode Design System
export const lightTheme: ThemeColors = {
  mode: 'light',
  background: '#f8f9ff',
  headerBackground: 'rgba(255, 255, 255, 0.88)',
  headerBorder: 'rgba(199, 210, 254, 0.65)',
  text: '#0b1c30',
  textSecondary: '#312e81',
  textMuted: '#6366f1',
  cardBackground: 'rgba(255, 255, 255, 0.92)',
  cardBorder: 'rgba(199, 210, 254, 0.75)',
  cardShadow: 'rgba(49, 46, 129, 0.08)',
  innerBoxBg: 'rgba(238, 242, 255, 0.80)',
  innerBoxBorder: 'rgba(199, 210, 254, 0.60)',
  inputBackground: '#ffffff',
  inputBorder: 'rgba(165, 180, 252, 0.75)',
  inputText: '#0b1c30',
  buttonBackground: 'rgba(224, 231, 255, 0.85)',
  buttonBorder: 'rgba(199, 210, 254, 0.80)',
  buttonText: '#312e81',
  sidebarRailBg: 'rgba(238, 242, 255, 0.95)',
  sidebarPanelBg: 'rgba(255, 255, 255, 0.95)',
  sidebarBorder: 'rgba(199, 210, 254, 0.70)',
  sidebarText: '#4338ca',
  sidebarTextActive: '#312e81',
  activeItemBg: 'rgba(49, 46, 129, 0.10)',
  primary: '#312e81',
  primaryLight: '#4f46e5',
  accent: '#d97706',
  secondary: '#059669',
  success: '#059669',
  successBg: 'rgba(5, 150, 105, 0.12)',
  warning: '#d97706',
  warningBg: 'rgba(217, 119, 6, 0.12)',
  danger: '#dc2626',
  dangerBg: 'rgba(220, 38, 38, 0.12)',
  modalBackdrop: 'rgba(11, 28, 48, 0.50)',
  modalPanelBg: '#ffffff',
  modalPanelBorder: 'rgba(199, 210, 254, 0.80)',
};

// vera.ng Dark Mode Design System
export const darkTheme: ThemeColors = {
  mode: 'dark',
  background: '#1e1b4b',
  headerBackground: 'rgba(30, 27, 75, 0.88)',
  headerBorder: 'rgba(199, 210, 254, 0.18)',
  text: '#f8f9ff',
  textSecondary: '#c7d2fe',
  textMuted: '#a5b4fc',
  cardBackground: 'rgba(49, 46, 129, 0.65)',
  cardBorder: 'rgba(199, 210, 254, 0.20)',
  cardShadow: 'rgba(0, 0, 0, 0.45)',
  innerBoxBg: 'rgba(23, 21, 58, 0.70)',
  innerBoxBorder: 'rgba(199, 210, 254, 0.14)',
  inputBackground: 'rgba(35, 31, 80, 0.85)',
  inputBorder: 'rgba(199, 210, 254, 0.24)',
  inputText: '#f8f9ff',
  buttonBackground: 'rgba(199, 210, 254, 0.14)',
  buttonBorder: 'rgba(199, 210, 254, 0.22)',
  buttonText: '#e0e7ff',
  sidebarRailBg: 'rgba(23, 21, 58, 0.95)',
  sidebarPanelBg: 'rgba(30, 27, 75, 0.96)',
  sidebarBorder: 'rgba(199, 210, 254, 0.16)',
  sidebarText: '#a5b4fc',
  sidebarTextActive: '#ffffff',
  activeItemBg: 'rgba(129, 140, 248, 0.22)',
  primary: '#818cf8',
  primaryLight: '#a5b4fc',
  accent: '#f59e0b',
  secondary: '#10b981',
  success: '#10b981',
  successBg: 'rgba(16, 185, 129, 0.20)',
  warning: '#f59e0b',
  warningBg: 'rgba(245, 158, 11, 0.20)',
  danger: '#ef4444',
  dangerBg: 'rgba(239, 68, 68, 0.20)',
  modalBackdrop: 'rgba(10, 5, 20, 0.82)',
  modalPanelBg: 'rgba(35, 31, 80, 0.96)',
  modalPanelBorder: 'rgba(199, 210, 254, 0.24)',
};
