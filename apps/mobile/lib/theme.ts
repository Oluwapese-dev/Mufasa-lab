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

export const lightTheme: ThemeColors = {
  mode: 'light',
  background: '#f8fafc',
  headerBackground: 'rgba(255, 255, 255, 0.80)',
  headerBorder: 'rgba(226, 232, 240, 0.80)',
  text: '#0f172a',
  textSecondary: '#334155',
  textMuted: '#64748b',
  cardBackground: 'rgba(255, 255, 255, 0.85)',
  cardBorder: 'rgba(226, 232, 240, 0.80)',
  cardShadow: 'rgba(31, 38, 135, 0.08)',
  innerBoxBg: 'rgba(248, 250, 252, 0.90)',
  innerBoxBorder: 'rgba(226, 232, 240, 0.80)',
  inputBackground: '#ffffff',
  inputBorder: 'rgba(226, 232, 240, 0.85)',
  inputText: '#0f172a',
  buttonBackground: 'rgba(241, 245, 249, 0.85)',
  buttonBorder: 'rgba(226, 232, 240, 0.80)',
  buttonText: '#334155',
  sidebarRailBg: 'rgba(241, 245, 249, 0.85)',
  sidebarPanelBg: 'rgba(255, 255, 255, 0.88)',
  sidebarBorder: 'rgba(226, 232, 240, 0.80)',
  sidebarText: '#64748b',
  sidebarTextActive: '#6d28d9',
  activeItemBg: 'rgba(124, 58, 237, 0.12)',
  primary: '#7c3aed',
  primaryLight: '#a855f7',
  accent: '#6366f1',
  success: '#10b981',
  successBg: 'rgba(16, 185, 129, 0.12)',
  warning: '#f59e0b',
  warningBg: 'rgba(245, 158, 11, 0.12)',
  danger: '#ef4444',
  dangerBg: 'rgba(239, 68, 68, 0.12)',
  modalBackdrop: 'rgba(15, 23, 42, 0.50)',
  modalPanelBg: 'rgba(255, 255, 255, 0.95)',
  modalPanelBorder: 'rgba(226, 232, 240, 0.85)',
};

export const darkTheme: ThemeColors = {
  mode: 'dark',
  background: '#030712',
  headerBackground: 'rgba(2, 6, 23, 0.80)',
  headerBorder: 'rgba(255, 255, 255, 0.10)',
  text: '#f8fafc',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  cardBackground: 'rgba(15, 23, 42, 0.75)',
  cardBorder: 'rgba(255, 255, 255, 0.12)',
  cardShadow: 'rgba(0, 0, 0, 0.5)',
  innerBoxBg: 'rgba(255, 255, 255, 0.04)',
  innerBoxBorder: 'rgba(255, 255, 255, 0.06)',
  inputBackground: 'rgba(15, 23, 42, 0.80)',
  inputBorder: 'rgba(255, 255, 255, 0.15)',
  inputText: '#f8fafc',
  buttonBackground: 'rgba(255, 255, 255, 0.08)',
  buttonBorder: 'rgba(255, 255, 255, 0.12)',
  buttonText: '#e2e8f0',
  sidebarRailBg: 'rgba(2, 6, 23, 0.85)',
  sidebarPanelBg: 'rgba(15, 23, 42, 0.85)',
  sidebarBorder: 'rgba(255, 255, 255, 0.10)',
  sidebarText: '#94a3b8',
  sidebarTextActive: '#ffffff',
  activeItemBg: 'rgba(124, 58, 237, 0.22)',
  primary: '#a855f7',
  primaryLight: '#c084fc',
  accent: '#818cf8',
  success: '#10b981',
  successBg: 'rgba(16, 185, 129, 0.20)',
  warning: '#f59e0b',
  warningBg: 'rgba(245, 158, 11, 0.20)',
  danger: '#ef4444',
  dangerBg: 'rgba(239, 68, 68, 0.20)',
  modalBackdrop: 'rgba(3, 7, 18, 0.82)',
  modalPanelBg: 'rgba(15, 23, 42, 0.94)',
  modalPanelBorder: 'rgba(255, 255, 255, 0.16)',
};
