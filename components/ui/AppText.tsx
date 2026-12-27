import { StyleSheet, Text, type TextProps } from 'react-native';

import { AppTheme } from '@/constants/theme';

type Variant = 'caption' | 'body' | 'bodyLarge' | 'title' | 'hero';

type Props = TextProps & {
  variant?: Variant;
  muted?: boolean;
};

export function AppText({ variant = 'body', muted, style, ...rest }: Props) {
  return (
    <Text
      style={[
        styles.base,
        { fontSize: AppTheme.fontSize[variant] },
        muted && styles.muted,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    color: AppTheme.colors.text,
    lineHeight: 28,
  },
  muted: {
    color: AppTheme.colors.textSecondary,
  },
});