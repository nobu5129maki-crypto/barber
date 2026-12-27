import { AppTheme } from '@/constants/theme';

const tintColorLight = AppTheme.colors.primary;
const tintColorDark = '#A8D5C4';

export default {
  light: {
    text: AppTheme.colors.text,
    background: AppTheme.colors.background,
    tint: tintColorLight,
    tabIconDefault: AppTheme.colors.textSecondary,
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#F4F1EC',
    background: '#152028',
    tint: tintColorDark,
    tabIconDefault: '#8A9AA6',
    tabIconSelected: tintColorDark,
  },
};