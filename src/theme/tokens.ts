export const brand = {
  red: '#E31C3F',
  yellow: '#FFC823',
  deepDark: '#1E001B',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export type TypographyStyle = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
};

export type TypographyScale = {
  display: TypographyStyle;
  title: TypographyStyle;
  heading: TypographyStyle;
  body: TypographyStyle;
  bodyMedium: TypographyStyle;
  caption: TypographyStyle;
  label: TypographyStyle;
  button: TypographyStyle;
};

const englishTypography: TypographyScale = {
  display: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.6,
  },
  title: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  heading: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  bodyMedium: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    lineHeight: 24,
  },
  caption: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.3,
  },
  button: {
    fontFamily: 'Outfit_600SemiBold',
    fontSize: 16,
    lineHeight: 20,
  },
};

const scriptTypography: TypographyScale = {
  display: {
    fontFamily: 'NotoSans_700Bold',
    fontSize: 34,
    lineHeight: 42,
  },
  title: {
    fontFamily: 'NotoSans_600SemiBold',
    fontSize: 24,
    lineHeight: 32,
  },
  heading: {
    fontFamily: 'NotoSans_600SemiBold',
    fontSize: 18,
    lineHeight: 26,
  },
  body: {
    fontFamily: 'NotoSans_400Regular',
    fontSize: 16,
    lineHeight: 24,
  },
  bodyMedium: {
    fontFamily: 'NotoSans_500Medium',
    fontSize: 16,
    lineHeight: 24,
  },
  caption: {
    fontFamily: 'NotoSans_400Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    fontFamily: 'NotoSans_600SemiBold',
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.2,
  },
  button: {
    fontFamily: 'NotoSans_600SemiBold',
    fontSize: 16,
    lineHeight: 22,
  },
};

export const typography = englishTypography;

export function getTypography(language: 'az' | 'en' | 'ru'): TypographyScale {
  return language === 'en' ? englishTypography : scriptTypography;
}

export const elevation = {
  none: {
    shadowColor: brand.deepDark,
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  card: {
    shadowColor: brand.deepDark,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  floating: {
    shadowColor: brand.deepDark,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
} as const;

export const hitSlop = { top: 8, right: 8, bottom: 8, left: 8 } as const;
export const minTouchTarget = 48;
export const maxContentWidth = 560;
export const desktopContentMaxWidth = 880;
export const sidebarWidth = 248;
export const rightRailWidth = 300;
