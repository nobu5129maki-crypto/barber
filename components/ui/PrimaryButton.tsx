import { Pressable, StyleSheet } from 'react-native';

import { AppTheme } from '@/constants/theme';
import { AppText } from '@/components/ui/AppText';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
};

export function PrimaryButton({ label, onPress, variant = 'primary' }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.secondary,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button">
      <AppText
        variant="bodyLarge"
        style={[styles.label, variant === 'secondary' && styles.secondaryLabel]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: AppTheme.minTouchSize,
    backgroundColor: AppTheme.colors.primary,
    borderRadius: AppTheme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: AppTheme.spacing.lg,
    paddingVertical: AppTheme.spacing.sm,
  },
  secondary: {
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 2,
    borderColor: AppTheme.colors.primary,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  secondaryLabel: {
    color: AppTheme.colors.primary,
  },
});