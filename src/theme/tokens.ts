export const colors = {
  light: {
    background: '#F7F8F5',
    surface: '#FFFFFF',
    surfaceMuted: '#EEF2ED',
    text: '#203D31',
    textStrong: '#173D30',
    textMuted: '#64746C',
    textSubtle: '#7A8880',
    textDisabled: '#98A39C',
    border: '#E8ECE7',
    brand: '#174D3A',
    brandMuted: '#557064',
    brandAccent: '#3D8B68',
    tabInactive: '#8A968F',
    success: '#287A50',
    warning: '#A66A16',
    danger: '#B54747',
    overlay: 'rgba(23, 61, 48, 0.12)',
  },
  dark: {
    background: '#101A16',
    surface: '#18251F',
    surfaceMuted: '#22332A',
    text: '#DCE7DF',
    textStrong: '#F2F7F3',
    textMuted: '#A6B6AC',
    textSubtle: '#8D9E93',
    textDisabled: '#66766C',
    border: '#2C3D33',
    brand: '#8AC5A5',
    brandMuted: '#A6C6B2',
    brandAccent: '#75B994',
    tabInactive: '#8D9E93',
    success: '#75C99A',
    warning: '#E5B45E',
    danger: '#E58B8B',
    overlay: 'rgba(0, 0, 0, 0.32)',
  },
} as const;

export type ColorScheme = keyof typeof colors;
export type AppColors = (typeof colors)[ColorScheme];

export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
  '7xl': 72,
} as const;

export const typography = {
  size: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 17,
    '2xl': 20,
    '3xl': 24,
    '4xl': 32,
    display: 42,
  },
  lineHeight: {
    xs: 14,
    sm: 18,
    md: 21,
    lg: 24,
    xl: 26,
    '2xl': 30,
    '3xl': 36,
    display: 48,
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  letterSpacing: {
    tight: -1.8,
    normal: 0,
    wide: 1.4,
    wider: 1.8,
  },
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 20,
  '2xl': 24,
  full: 999,
} as const;

export const lightTheme = colors.light;
export const darkTheme = colors.dark;
