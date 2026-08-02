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
  headerBackground: 'rgba(255, 255, 255, 0.88)',
  headerBorder: 'rgba(226, 232, 240, 0.85)',
  text: '#0f172a',
  textSecondary: '#334155',
  textMuted: '#64748b',
  cardBackground: 'rgba(255, 255, 255, 0.88)',
  cardBorder: 'rgba(226, 232, 240, 0.9)',
  cardShadow: 'rgba(31, 38, 135, 0.07)',
  innerBoxBg: 'rgba(241, 245, 249, 0.75)',
  innerBoxBorder: 'rgba(226, 232, 240, 0.85)',
  inputBackground: 'rgba(255, 255, 255, 0.95)',
  inputBorder: 'rgba(203, 213, 225, 0.9)',
  inputText: '#0f172a',
  buttonBackground: 'rgba(241, 245, 249, 0.95)',
  buttonBorder: 'rgba(203, 213, 225, 0.9)',
  buttonText: '#334155',
  sidebarRailBg: '#f1f5f9',
  sidebarPanelBg: 'rgba(255, 255, 255, 0.96)',
  sidebarBorder: 'rgba(226, 232, 240, 0.9)',
  sidebarText: '#64748b',
  sidebarTextActive: '#0f172a',
  activeItemBg: 'rgba(99, 102, 241, 0.12)',
  primary: '#6366f1',
  primaryLight: '#818cf8',
  accent: '#7c3aed',
  success: '#10b981',
  successBg: 'rgba(16, 185, 129, 0.12)',
  warning: '#f59e0b',
  warningBg: 'rgba(245, 158, 11, 0.12)',
  danger: '#ef4444',
  dangerBg: 'rgba(239, 68, 68, 0.12)',
  modalBackdrop: 'rgba(15, 23, 42, 0.45)',
  modalPanelBg: 'rgba(255, 255, 255, 0.95)',
  modalPanelBorder: 'rgba(226, 232, 240, 0.95)',
};

export const darkTheme: ThemeColors = {
  mode: 'dark',
  background: '#030712',
  headerBackground: 'rgba(9, 13, 22, 0.92)',
  headerBorder: 'rgba(255, 255, 255, 0.1)',
  text: '#f8fafc',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  cardBackground: 'rgba(15, 23, 42, 0.75)',
  cardBorder: 'rgba(255, 255, 255, 0.1)',
  cardShadow: 'rgba(0, 0, 0, 0.5)',
  innerBoxBg: 'rgba(255, 255, 255, 0.04)',
  innerBoxBorder: 'rgba(255, 255, 255, 0.07)',
  inputBackground: 'rgba(15, 23, 42, 0.85)',
  inputBorder: 'rgba(255, 255, 255, 0.14)',
  inputText: '#ffffff',
  buttonBackground: 'rgba(255, 255, 255, 0.06)',
  buttonBorder: 'rgba(255, 255, 255, 0.12)',
  buttonText: '#cbd5e1',
  sidebarRailBg: '#0d1322',
  sidebarPanelBg: '#0f172a',
  sidebarBorder: 'rgba(255, 255, 255, 0.12)',
  sidebarText: '#94a3b8',
  sidebarTextActive: '#ffffff',
  activeItemBg: 'rgba(124, 58, 237, 0.22)',
  primary: '#818cf8',
  primaryLight: '#a78bfa',
  accent: '#a855f7',
  success: '#34d399',
  successBg: 'rgba(16, 185, 129, 0.15)',
  warning: '#fbbf24',
  warningBg: 'rgba(245, 158, 11, 0.15)',
  danger: '#f87171',
  dangerBg: 'rgba(239, 68, 68, 0.15)',
  modalBackdrop: 'rgba(3, 7, 18, 0.82)',
  modalPanelBg: 'rgba(15, 23, 42, 0.94)',
  modalPanelBorder: 'rgba(255, 255, 255, 0.16)',
};
