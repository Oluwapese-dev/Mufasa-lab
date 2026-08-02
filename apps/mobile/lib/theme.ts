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
  inputBackground: string;
  inputBorder: string;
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
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
}

export const lightTheme: ThemeColors = {
  mode: 'light',
  background: '#f8fafc',
  headerBackground: 'rgba(255, 255, 255, 0.95)',
  headerBorder: 'rgba(226, 232, 240, 0.9)',
  text: '#0f172a',
  textSecondary: '#334155',
  textMuted: '#64748b',
  cardBackground: '#ffffff',
  cardBorder: '#e2e8f0',
  inputBackground: '#f1f5f9',
  inputBorder: '#cbd5e1',
  buttonBackground: '#f1f5f9',
  buttonBorder: '#cbd5e1',
  buttonText: '#334155',
  sidebarRailBg: '#f1f5f9',
  sidebarPanelBg: '#ffffff',
  sidebarBorder: 'rgba(226, 232, 240, 0.9)',
  sidebarText: '#64748b',
  sidebarTextActive: '#0f172a',
  activeItemBg: 'rgba(99, 102, 241, 0.12)',
  primary: '#6366f1',
  primaryLight: '#818cf8',
  success: '#10b981',
  successBg: 'rgba(16, 185, 129, 0.1)',
  warning: '#f59e0b',
  warningBg: 'rgba(245, 158, 11, 0.1)',
  danger: '#ef4444',
  dangerBg: 'rgba(239, 68, 68, 0.1)',
};

export const darkTheme: ThemeColors = {
  mode: 'dark',
  background: '#030712',
  headerBackground: 'rgba(9, 13, 22, 0.95)',
  headerBorder: 'rgba(255, 255, 255, 0.1)',
  text: '#f8fafc',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  cardBackground: 'rgba(15, 23, 42, 0.75)',
  cardBorder: 'rgba(255, 255, 255, 0.08)',
  inputBackground: 'rgba(255, 255, 255, 0.05)',
  inputBorder: 'rgba(255, 255, 255, 0.12)',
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
  success: '#34d399',
  successBg: 'rgba(16, 185, 129, 0.15)',
  warning: '#fbbf24',
  warningBg: 'rgba(245, 158, 11, 0.15)',
  danger: '#f87171',
  dangerBg: 'rgba(239, 68, 68, 0.15)',
};
