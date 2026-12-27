import { useState } from 'react';
import { Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import {
  INTERVAL_WEEK_PRESETS,
  INTERVAL_WEEKS_MAX,
  INTERVAL_WEEKS_MIN,
  clampIntervalWeeks,
  isPresetIntervalWeeks,
} from '@/constants/interval';
import { AppTheme } from '@/constants/theme';
import { useAppData } from '@/contexts/AppDataContext';
import { useAuth } from '@/contexts/AuthContext';

export default function SettingsScreen() {
  const { settings, persistSettings } = useAppData();
  const { logout } = useAuth();
  const [customWeeks, setCustomWeeks] = useState(
    () => String(isPresetIntervalWeeks(settings.intervalWeeks) ? '' : settings.intervalWeeks),
  );
  const usingCustom = !isPresetIntervalWeeks(settings.intervalWeeks);

  const applyCustom = () => {
    const n = clampIntervalWeeks(Number(customWeeks));
    if (!customWeeks.trim() || n < INTERVAL_WEEKS_MIN) return;
    persistSettings({ ...settings, intervalWeeks: n });
  };

  return (
    <ScreenContainer scroll>
      <AppText variant="title" style={styles.title}>
        設定
      </AppText>
      <AppText muted style={styles.lead}>
        カット間隔と通知を調整できます。よく使う週数はボタン、それ以外は下で自由に指定できます。
      </AppText>

      <View style={styles.card}>
        <AppText variant="bodyLarge" style={styles.rowLabel}>
          カット間隔（よく使う目安）
        </AppText>
        <View style={styles.weekRow}>
          {INTERVAL_WEEK_PRESETS.map((w) => (
            <Pressable
              key={w}
              onPress={() => {
                setCustomWeeks('');
                persistSettings({ ...settings, intervalWeeks: w });
              }}
              style={[styles.weekChip, settings.intervalWeeks === w && styles.weekChipActive]}>
              <AppText style={settings.intervalWeeks === w ? styles.weekChipTextActive : undefined}>
                {w}週
              </AppText>
            </Pressable>
          ))}
        </View>
        {usingCustom ? (
          <AppText muted style={styles.currentCustom}>
            現在: {settings.intervalWeeks} 週間（自由指定）
          </AppText>
        ) : null}
        <AppText variant="bodyLarge" style={[styles.rowLabel, styles.customLabel]}>
          自由に指定（{INTERVAL_WEEKS_MIN}〜{INTERVAL_WEEKS_MAX} 週）
        </AppText>
        <View style={styles.customRow}>
          <TextInput
            value={customWeeks}
            onChangeText={setCustomWeeks}
            keyboardType="number-pad"
            placeholder="例: 18"
            style={styles.customInput}
          />
          <Pressable style={styles.applyBtn} onPress={applyCustom}>
            <AppText style={styles.applyBtnText}>適用</AppText>
          </Pressable>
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
  lead: { marginBottom: AppTheme.spacing.lg, lineHeight: 26 },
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
  customLabel: { marginTop: AppTheme.spacing.sm },
  currentCustom: { marginTop: 4 },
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
  customRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  customInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: AppTheme.radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: AppTheme.fontSize.body,
    backgroundColor: AppTheme.colors.surface,
  },
  applyBtn: {
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: AppTheme.radius.sm,
    backgroundColor: AppTheme.colors.primary,
    justifyContent: 'center',
  },
  applyBtnText: { color: '#fff', fontWeight: '600', fontSize: AppTheme.fontSize.body },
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