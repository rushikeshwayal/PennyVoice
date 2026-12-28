import { lightTheme, radius, spacing, typography } from '@/src/theme/tokens';

export { colors, darkTheme, lightTheme, radius, spacing, typography } from '@/src/theme/tokens';
export type { AppColors, ColorScheme } from '@/src/theme/tokens';

export const theme = {
  colors: lightTheme,
  spacing,
  typography,
  radius,
};

export type AppTheme = typeof theme;
