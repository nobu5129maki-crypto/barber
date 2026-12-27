/** 40〜60代向け：大きめ文字・押しやすいタップ領域 */
export const AppTheme = {
  colors: {
    background: '#F4F1EC',
    surface: '#FFFFFF',
    text: '#1E2A32',
    textSecondary: '#5C6B76',
    primary: '#2D5F4F',
    primaryPressed: '#234A3D',
    accent: '#C9A227',
    border: '#D8D2C8',
    danger: '#B54A4A',
    success: '#3D7A5C',
    tabBar: '#FFFFFF',
  },
  fontSize: {
    caption: 15,
    body: 18,
    bodyLarge: 22,
    title: 26,
    hero: 32,
  },
  spacing: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 20,
  },
  minTouchSize: 52,
} as const;