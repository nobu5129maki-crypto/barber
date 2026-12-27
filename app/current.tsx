import { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import { Stack, useRouter } from 'expo-router';

import { PhotoSourceButtons } from '@/components/PhotoSourceButtons';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { AppTheme } from '@/constants/theme';
import { useAppData } from '@/contexts/AppDataContext';

export default function CurrentPhotoScreen() {
  const router = useRouter();
  const { settings, updateCurrentPhoto } = useAppData();
  const [uri, setUri] = useState(settings.currentPhotoUri);
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    if (!uri) {
      Alert.alert('写真がありません', '撮影またはアルバムから選んでください。');
      return;
    }
    setSaving(true);
    try {
      await updateCurrentPhoto(uri);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'いまの髪型' }} />
      <ScreenContainer scroll>
        <AppText muted style={styles.lead}>
          伸び具合の確認用です。履歴には載りません。散髪した日の記録は「散髪を記録する」から行ってください。
        </AppText>
        <PhotoSourceButtons label="いまの髪型" uri={uri} onChange={setUri} />
        <PrimaryButton label={saving ? '保存中…' : '保存する'} onPress={onSave} />
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  lead: { marginBottom: AppTheme.spacing.lg, lineHeight: 26 },
});