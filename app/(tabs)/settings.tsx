import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { AppTheme } from '@/constants/theme';
import { useAppData } from '@/contexts/AppDataContext';
import { useAuth } from '@/contexts/AuthContext';

const WEEK_OPTIONS = [3, 4, 5, 6, 8];

export default function SettingsScreen() {
  const { settings, persistSettings } = useAppData();
  const { logout } = useAuth();

  return (
    <ScreenContainer scroll>
      <AppText variant="title" style={styles.title}>
        設定
      </AppText>
      <AppText muted style={styles.lead}>
        カット間隔と通知を調整できます。
      </AppText>

      <View style={styles.card}>
        <AppText variant="bodyLarge" style={styles.rowLabel}>
          カット間隔
        </AppText>
        <View style={styles.weekRow}>
          {WEEK_OPTIONS.map((w) => (
            <Pressable
              key={w}
              onPress={() => persistSettings({ ...settings, intervalWeeks: w })}
              style={[styles.weekChip, settings.intervalWeeks === w && styles.weekChipActive]}>
              <AppText style={settings.intervalWeeks === w ? styles.weekChipTextActive : undefined}>
                {w}週
              </AppText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.switchRow}>
          <AppText variant="bodyLarge" style={styles.rowLabel}>
            通知
          </AppText>
          <Switch
            value={settings.notifyEnabled}
            onValueChange={(notifyEnabled) => persistSettings({ ...settings, notifyEnabled })}
          />
        </View>
        <AppText muted>次の目安日の朝（{settings.notifyHour}時）にローカル通知します。</AppText>
      </View>

      <Pressable style={styles.logout} onPress={() => logout()}>
        <AppText style={styles.logoutText}>ログアウト</AppText>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontWeight: '700', marginBottom: AppTheme.spacing.sm },
  lead: { marginBottom: AppTheme.spacing.lg },
  card: {
    backgroundColor: AppTheme.colors.surface,
    borderRadius: AppTheme.radius.md,
    padding: AppTheme.spacing.lg,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    marginBottom: AppTheme.spacing.md,
    gap: AppTheme.spacing.sm,
  },
  rowLabel: { fontWeight: '600' },
  weekRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  weekChip: {
    minWidth: 56,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: AppTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekChipActive: { borderColor: AppTheme.colors.primary, backgroundColor: '#E6F0EC' },
  weekChipTextActive: { color: AppTheme.colors.primary, fontWeight: '700' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logout: {
    marginTop: AppTheme.spacing.lg,
    minHeight: AppTheme.minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: AppTheme.radius.md,
    backgroundColor: AppTheme.colors.danger,
  },
  logoutText: { color: '#fff', fontWeight: '600', fontSize: AppTheme.fontSize.bodyLarge },
});