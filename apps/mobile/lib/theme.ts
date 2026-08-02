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

// vera.ng Light Mode Design System (from globals.css)
export const lightTheme: ThemeColors = {
  mode: 'light',
  background: '#f8f9ff',
  headerBackground: 'rgba(248, 249, 255, 0.88)',
  headerBorder: '#c7d2fe',
  text: '#0b1c30',
  textSecondary: '#4338ca',
  textMuted: '#4338ca',
  cardBackground: 'rgba(255, 255, 255, 0.4)',
  cardBorder: 'rgba(255, 255, 255, 0.5)',
  cardShadow: 'rgba(31, 38, 135, 0.07)',
  innerBoxBg: 'rgba(224, 231, 255, 0.6)',
  innerBoxBorder: '#c7d2fe',
  inputBackground: 'rgba(255, 255, 255, 0.7)',
  inputBorder: '#a5b4fc',
  inputText: '#0b1c30',
  buttonBackground: '#312e81',
  buttonBorder: '#312e81',
  buttonText: '#ffffff',
  sidebarRailBg: 'rgba(224, 231, 255, 0.95)',
  sidebarPanelBg: 'rgba(248, 249, 255, 0.95)',
  sidebarBorder: '#c7d2fe',
  sidebarText: '#4338ca',
  sidebarTextActive: '#0b1c30',
  activeItemBg: 'rgba(49, 46, 129, 0.10)',
  primary: '#312e81',
  primaryLight: '#4f46e5',
  accent: '#d97706',
  secondary: '#059669',
  success: '#10b981',
  successBg: 'rgba(16, 185, 129, 0.12)',
  warning: '#f59e0b',
  warningBg: 'rgba(245, 158, 11, 0.12)',
  danger: '#dc2626',
  dangerBg: 'rgba(220, 38, 38, 0.12)',
  modalBackdrop: 'rgba(11, 28, 48, 0.50)',
  modalPanelBg: '#ffffff',
  modalPanelBorder: '#c7d2fe',
};

// vera.ng Dark Mode Design System (from globals.css)
export const darkTheme: ThemeColors = {
  mode: 'dark',
  background: '#1e1b4b',
  headerBackground: 'rgba(30, 27, 75, 0.88)',
  headerBorder: '#314865',
  text: '#e0e7ff',
  textSecondary: '#a0aec0',
  textMuted: '#a0aec0',
  cardBackground: 'rgba(19, 42, 66, 0.5)',
  cardBorder: 'rgba(255, 255, 255, 0.1)',
  cardShadow: 'rgba(0, 0, 0, 0.3)',
  innerBoxBg: 'rgba(26, 54, 84, 0.70)',
  innerBoxBorder: '#314865',
  inputBackground: 'rgba(26, 54, 84, 0.70)',
  inputBorder: '#314865',
  inputText: '#e0e7ff',
  buttonBackground: '#c7d2fe',
  buttonBorder: '#c7d2fe',
  buttonText: '#1e1b4b',
  sidebarRailBg: 'rgba(26, 54, 84, 0.95)',
  sidebarPanelBg: 'rgba(30, 27, 75, 0.95)',
  sidebarBorder: '#314865',
  sidebarText: '#a0aec0',
  sidebarTextActive: '#e0e7ff',
  activeItemBg: 'rgba(199, 210, 254, 0.15)',
  primary: '#c7d2fe',
  primaryLight: '#e0e7ff',
  accent: '#d97706',
  secondary: '#059669',
  success: '#10b981',
  successBg: 'rgba(16, 185, 129, 0.20)',
  warning: '#f59e0b',
  warningBg: 'rgba(245, 158, 11, 0.20)',
  danger: '#ef4444',
  dangerBg: 'rgba(239, 68, 68, 0.20)',
  modalBackdrop: 'rgba(10, 5, 20, 0.60)',
  modalPanelBg: '#312e81',
  modalPanelBorder: '#314865',
};
