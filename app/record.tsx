import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';

import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { AppTheme } from '@/constants/theme';
import { useAppData } from '@/contexts/AppDataContext';
import { isoToday } from '@/lib/status';
import type { HaircutRecord } from '@/types/haircut';

async function pickPhoto(): Promise<string | undefined> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return undefined;
  const result = await ImagePicker.launchCameraAsync({ quality: 0.7, allowsEditing: true });
  if (result.canceled || !result.assets[0]) return undefined;
  return result.assets[0].uri;
}

export default function RecordScreen() {
  const router = useRouter();
  const { addRecord } = useAppData();
  const [date, setDate] = useState(isoToday());
  const [memo, setMemo] = useState('');
  const [idealUri, setIdealUri] = useState<string | undefined>();
  const [currentUri, setCurrentUri] = useState<string | undefined>();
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
        currentPhotoUri: currentUri,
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
          散髪日と「理想の状態」の写真を残しましょう。
        </AppText>

        <AppText style={styles.label}>散髪した日（YYYY-MM-DD）</AppText>
        <TextInput value={date} onChangeText={setDate} style={styles.input} placeholder="2026-12-27" />

        <AppText style={styles.label}>理想の状態（散髪直後）</AppText>
        <Pressable style={styles.photoBtn} onPress={async () => setIdealUri(await pickPhoto())}>
          <AppText style={styles.photoBtnText}>{idealUri ? '撮り直す' : 'カメラで撮影'}</AppText>
        </Pressable>
        {idealUri ? <Image source={{ uri: idealUri }} style={styles.preview} /> : null}

        <AppText style={styles.label}>いまの髪型（任意）</AppText>
        <Pressable style={styles.photoBtn} onPress={async () => setCurrentUri(await pickPhoto())}>
          <AppText style={styles.photoBtnText}>{currentUri ? '撮り直す' : 'カメラで撮影'}</AppText>
        </Pressable>
        {currentUri ? <Image source={{ uri: currentUri }} style={styles.preview} /> : null}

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
  photoBtn: {
    marginTop: 8,
    minHeight: AppTheme.minTouchSize,
    borderRadius: AppTheme.radius.md,
    borderWidth: 2,
    borderColor: AppTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppTheme.colors.surface,
  },
  photoBtnText: { color: AppTheme.colors.primary, fontWeight: '600', fontSize: AppTheme.fontSize.body },
  preview: {
    marginTop: AppTheme.spacing.sm,
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: AppTheme.radius.md,
    backgroundColor: '#EBE6DE',
  },
});