import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { Stack, useRouter } from 'expo-router';

import { PhotoSourceButtons } from '@/components/PhotoSourceButtons';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { AppTheme } from '@/constants/theme';
import { useAppData } from '@/contexts/AppDataContext';
import { isoToday } from '@/lib/status';
import type { HaircutRecord } from '@/types/haircut';

export default function RecordScreen() {
  const router = useRouter();
  const { addRecord } = useAppData();
  const [date, setDate] = useState(isoToday());
  const [memo, setMemo] = useState('');
  const [idealUri, setIdealUri] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    if (!date) return;
    setSaving(true);
    try {
      const record: HaircutRecord = {
        id: `r_${Date.now()}`,
        date,
        memo: memo.trim() || undefined,
        idealPhotoUri: idealUri,
      };
      await addRecord(record);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: '散髪を記録' }} />
      <ScreenContainer scroll>
        <AppText muted style={styles.lead}>
          散髪した日だけでも記録できます。写真は任意です（付けると履歴・比較に便利です）。
        </AppText>

        <AppText style={styles.label}>散髪した日（YYYY-MM-DD）</AppText>
        <TextInput value={date} onChangeText={setDate} style={styles.input} placeholder="2026-12-27" />

        <PhotoSourceButtons
          label="理想の状態（散髪直後）"
          hint="任意。散髪直後の写真を付けると履歴と比較に使えます。"
          uri={idealUri}
          onChange={(u) => setIdealUri(u)}
        />

        <AppText style={styles.label}>メモ</AppText>
        <TextInput
          value={memo}
          onChangeText={setMemo}
          style={[styles.input, styles.memo]}
          multiline
          placeholder="店名・スタイルなど"
        />

        <PrimaryButton label={saving ? '保存中…' : '保存する'} onPress={onSave} />
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  lead: { marginBottom: AppTheme.spacing.lg, lineHeight: 26 },
  label: { fontWeight: '600', marginTop: AppTheme.spacing.md },
  input: {
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: AppTheme.radius.sm,
    padding: 12,
    fontSize: AppTheme.fontSize.body,
    marginTop: 6,
    backgroundColor: AppTheme.colors.surface,
  },
  memo: { minHeight: 96, textAlignVertical: 'top' },
});