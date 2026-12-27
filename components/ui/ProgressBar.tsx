import { StyleSheet, View } from 'react-native';

import { AppTheme } from '@/constants/theme';

export function ProgressBar({ ratio }: { ratio: number }) {
  const pct = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
  return (
    <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ now: pct, min: 0, max: 100 }}>
      <View style={[styles.fill, { width: `${pct}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 12,
    backgroundColor: '#EBE6DE',
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: AppTheme.spacing.sm,
  },
  fill: {
    height: '100%',
    backgroundColor: AppTheme.colors.primary,
    borderRadius: 8,
  },
});