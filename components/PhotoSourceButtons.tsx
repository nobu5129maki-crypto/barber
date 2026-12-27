import * as ImagePicker from 'expo-image-picker';
import { Alert, Image, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppTheme } from '@/constants/theme';
import { persistImageUri } from '@/lib/persistImage';

type Props = {
  label: string;
  hint?: string;
  uri?: string;
  onChange: (uri: string | undefined) => void;
};

async function takePhoto(): Promise<string | undefined> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('カメラ', 'カメラの使用が許可されていません。設定から許可してください。');
    return undefined;
  }
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.75,
    allowsEditing: false,
  });
  if (result.canceled || !result.assets[0]?.uri) return undefined;
  return persistImageUri(result.assets[0].uri);
}

async function pickFromLibrary(): Promise<string | undefined> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('写真', '写真ライブラリへのアクセスが許可されていません。設定から許可してください。');
    return undefined;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.75,
    allowsEditing: false,
  });
  if (result.canceled || !result.assets[0]?.uri) return undefined;
  return persistImageUri(result.assets[0].uri);
}

export function PhotoSourceButtons({ label, hint, uri, onChange }: Props) {
  return (
    <View style={styles.block}>
      <AppText style={styles.label}>{label}</AppText>
      {hint ? <AppText muted style={styles.fieldHint}>{hint}</AppText> : null}
      <View style={styles.row}>
        <Pressable
          style={[styles.btn, styles.btnPrimary]}
          onPress={async () => onChange(await takePhoto())}>
          <AppText style={styles.btnPrimaryText}>カメラで撮る</AppText>
        </Pressable>
        <Pressable
          style={[styles.btn, styles.btnSecondary]}
          onPress={async () => onChange(await pickFromLibrary())}>
          <AppText style={styles.btnSecondaryText}>写真を選ぶ</AppText>
        </Pressable>
      </View>
      {uri ? (
        <>
          <Image source={{ uri }} style={styles.preview} resizeMode="cover" />
          <Pressable onPress={() => onChange(undefined)}>
            <AppText style={styles.remove}>写真を削除</AppText>
          </Pressable>
        </>
      ) : (
        <AppText muted style={styles.hint}>
          撮影またはアルバムから選ぶと、ここにプレビューが表示されます。
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { marginTop: AppTheme.spacing.md },
  label: { fontWeight: '600', marginBottom: AppTheme.spacing.xs },
  fieldHint: { marginBottom: AppTheme.spacing.xs, lineHeight: 22, fontSize: AppTheme.fontSize.caption },
  row: { flexDirection: 'row', gap: AppTheme.spacing.sm },
  btn: {
    flex: 1,
    minHeight: AppTheme.minTouchSize,
    borderRadius: AppTheme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  btnPrimary: { backgroundColor: AppTheme.colors.primary },
  btnPrimaryText: { color: '#fff', fontWeight: '600', fontSize: AppTheme.fontSize.body },
  btnSecondary: {
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 2,
    borderColor: AppTheme.colors.primary,
  },
  btnSecondaryText: { color: AppTheme.colors.primary, fontWeight: '600', fontSize: AppTheme.fontSize.body },
  preview: {
    marginTop: AppTheme.spacing.sm,
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: AppTheme.radius.md,
    backgroundColor: '#EBE6DE',
  },
  hint: { marginTop: AppTheme.spacing.sm, lineHeight: 24 },
  remove: { marginTop: AppTheme.spacing.sm, color: AppTheme.colors.danger, fontWeight: '600', textAlign: 'center' },
});