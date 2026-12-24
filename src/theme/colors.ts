import { brand } from '@/theme/tokens';

export type ColorSchemeName = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  backgroundElevated: string;
  surface: string;
  surfaceMuted: string;
  overlay: string;
  text: string;
  textSecondary: string;
  textInverse: string;
  primary: string;
  primaryPressed: string;
  primaryMuted: string;
  accent: string;
  accentMuted: string;
  border: string;
  borderStrong: string;
  success: string;
  warning: string;
  danger: string;
  tabBar: string;
  tabInactive: string;
  inputBackground: string;
  skeleton: string;
};

export const lightColors: ThemeColors = {
  background: brand.white,
  backgroundElevated: '#FBF8F9',
  surface: '#F4F0F2',
  surfaceMuted: '#EBE4E7',
  overlay: 'rgba(30, 0, 27, 0.48)',
  text: brand.deepDark,
  textSecondary: '#6B5566',
  textInverse: brand.white,
  primary: brand.red,
  primaryPressed: '#C41635',
  primaryMuted: 'rgba(227, 28, 63, 0.12)',
  accent: brand.yellow,
  accentMuted: 'rgba(255, 200, 35, 0.22)',
  border: '#E6DDE1',
  borderStrong: '#D3C5CB',
  success: '#1F8A4C',
  warning: '#B8860B',
  danger: brand.red,
  tabBar: brand.white,
  tabInactive: '#8A7384',
  inputBackground: '#F7F3F5',
  skeleton: '#E8DFE3',
};

export const darkColors: ThemeColors = {
  background: brand.deepDark,
  backgroundElevated: '#2A0826',
  surface: '#34102F',
  surfaceMuted: '#43183C',
  overlay: 'rgba(0, 0, 0, 0.56)',
  text: brand.white,
  textSecondary: '#D4C2CE',
  textInverse: brand.deepDark,
  primary: brand.red,
  primaryPressed: '#FF4D6A',
  primaryMuted: 'rgba(227, 28, 63, 0.22)',
  accent: brand.yellow,
  accentMuted: 'rgba(255, 200, 35, 0.16)',
  border: '#4A2344',
  borderStrong: '#63345B',
  success: '#4CD37A',
  warning: brand.yellow,
  danger: '#FF6B81',
  tabBar: '#25041F',
  tabInactive: '#B79AAD',
  inputBackground: '#2C0B28',
  skeleton: '#43183C',
};

export const palettes: Record<ColorSchemeName, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};
