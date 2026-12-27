import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { AppTheme } from '@/constants/theme';
import { useAppData } from '@/contexts/AppDataContext';
import { computeHaircutStatus } from '@/lib/status';

export default function HomeScreen() {
  const router = useRouter();
  const { settings, records } = useAppData();
  const status = computeHaircutStatus(settings, records);

  const statusBorder =
    status.kind === 'over'
      ? AppTheme.colors.danger
      : status.kind === 'soon'
        ? AppTheme.colors.accent
        : AppTheme.colors.success;

  return (
    <ScreenContainer scroll>
      <AppText variant="hero" style={styles.hero}>
        散髪サポート
      </AppText>
      <AppText muted style={styles.lead}>
        次の散髪の目安日と、いまの伸び具合の目安です。
      </AppText>

      <View style={[styles.card, { borderLeftColor: statusBorder, borderLeftWidth: 6 }]}>
        {status.kind === 'empty' ? (
          <AppText>{status.message}</AppText>
        ) : (
          <>
            <AppText muted>前回の散髪</AppText>
            <AppText variant="title" style={styles.big}>
              {status.lastLabel}
            </AppText>
            <AppText muted style={styles.gapTop}>
              次の目安日
            </AppText>
            <AppText variant="title" style={styles.big}>
              {status.nextLabel}
            </AppText>
            <AppText style={styles.gapTop}>
              {status.daysRemaining >= 0
                ? `あと ${status.daysRemaining} 日`
                : `${-status.daysRemaining} 日過ぎています`}
            </AppText>
            <AppText muted style={styles.gapTop}>
              {status.message}
            </AppText>
            <AppText muted style={styles.gapTop}>
              伸びの目安（間隔に対する経過 {Math.round(status.progressRatio * 100)}%）
            </AppText>
            <ProgressBar ratio={status.progressRatio} />
            <AppText muted style={styles.hint}>
              {status.progressRatio >= 0.75 ? 'そろそろ行きどきゾーン' : '様子見ゾーン'}
            </AppText>
          </>
        )}
      </View>

      <View style={styles.actions}>
        <PrimaryButton label="散髪を記録する" onPress={() => router.push('/record')} />
        <PrimaryButton
          label="いまの髪型を撮る"
          variant="secondary"
          onPress={() => router.push('/current')}
        />
        <PrimaryButton
          label="写真を比較する"
          variant="secondary"
          onPress={() => router.push('/compare')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: { fontWeight: '700', marginBottom: AppTheme.spacing.sm },
  lead: { marginBottom: AppTheme.spacing.lg },
  card: {
    backgroundColor: AppTheme.colors.surface,
    borderRadius: AppTheme.radius.lg,
    padding: AppTheme.spacing.lg,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    marginBottom: AppTheme.spacing.xl,
  },
  big: { fontWeight: '700' },
  gapTop: { marginTop: AppTheme.spacing.sm },
  hint: { marginTop: AppTheme.spacing.xs },
  actions: { gap: AppTheme.spacing.md },
});