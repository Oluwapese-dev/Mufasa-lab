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
  background: '#f8fafc',
  headerBackground: 'rgba(255, 255, 255, 0.88)',
  headerBorder: 'rgba(226, 232, 240, 0.8)',
  text: '#0f172a',
  textSecondary: '#64748b',
  textMuted: '#64748b',
  cardBackground: 'rgba(255, 255, 255, 0.85)',
  cardBorder: 'rgba(226, 232, 240, 0.8)',
  cardShadow: 'rgba(0, 0, 0, 0.05)',
  innerBoxBg: 'rgba(241, 245, 249, 0.8)',
  innerBoxBorder: 'rgba(226, 232, 240, 0.8)',
  inputBackground: 'rgba(255, 255, 255, 0.9)',
  inputBorder: 'rgba(226, 232, 240, 0.8)',
  inputText: '#0f172a',
  buttonBackground: '#6366f1',
  buttonBorder: '#6366f1',
  buttonText: '#ffffff',
  sidebarRailBg: 'rgba(241, 245, 249, 0.95)',
  sidebarPanelBg: 'rgba(255, 255, 255, 0.95)',
  sidebarBorder: 'rgba(226, 232, 240, 0.8)',
  sidebarText: '#64748b',
  sidebarTextActive: '#0f172a',
  activeItemBg: 'rgba(99, 102, 241, 0.10)',
  primary: '#6366f1',
  primaryLight: '#818cf8',
  accent: '#f1f5f9',
  secondary: '#f1f5f9',
  success: '#10b981',
  successBg: 'rgba(16, 185, 129, 0.12)',
  warning: '#f59e0b',
  warningBg: 'rgba(245, 158, 11, 0.12)',
  danger: '#ef4444',
  dangerBg: 'rgba(239, 68, 68, 0.12)',
  modalBackdrop: 'rgba(15, 23, 42, 0.50)',
  modalPanelBg: '#ffffff',
  modalPanelBorder: 'rgba(226, 232, 240, 0.8)',
};

// vera.ng Dark Mode Design System (from globals.css)
export const darkTheme: ThemeColors = {
  mode: 'dark',
  background: '#030712',
  headerBackground: 'rgba(3, 7, 18, 0.88)',
  headerBorder: 'rgba(255, 255, 255, 0.12)',
  text: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#94a3b8',
  cardBackground: 'rgba(15, 23, 42, 0.65)',
  cardBorder: 'rgba(255, 255, 255, 0.12)',
  cardShadow: 'rgba(0, 0, 0, 0.45)',
  innerBoxBg: 'rgba(30, 41, 59, 0.70)',
  innerBoxBorder: 'rgba(255, 255, 255, 0.08)',
  inputBackground: 'rgba(30, 41, 59, 0.70)',
  inputBorder: 'rgba(255, 255, 255, 0.12)',
  inputText: '#f8fafc',
  buttonBackground: '#818cf8',
  buttonBorder: '#818cf8',
  buttonText: '#ffffff',
  sidebarRailBg: 'rgba(15, 23, 42, 0.95)',
  sidebarPanelBg: 'rgba(3, 7, 18, 0.96)',
  sidebarBorder: 'rgba(255, 255, 255, 0.12)',
  sidebarText: '#94a3b8',
  sidebarTextActive: '#ffffff',
  activeItemBg: 'rgba(129, 140, 248, 0.15)',
  primary: '#818cf8',
  primaryLight: '#c7d2fe',
  accent: '#1e293b',
  secondary: '#1e293b',
  success: '#10b981',
  successBg: 'rgba(16, 185, 129, 0.20)',
  warning: '#f59e0b',
  warningBg: 'rgba(245, 158, 11, 0.20)',
  danger: '#f87171',
  dangerBg: 'rgba(248, 113, 113, 0.20)',
  modalBackdrop: 'rgba(3, 7, 18, 0.82)',
  modalPanelBg: 'rgba(15, 23, 42, 0.96)',
  modalPanelBorder: 'rgba(255, 255, 255, 0.12)',
};
