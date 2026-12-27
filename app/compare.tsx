import { Image, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';

import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { AppTheme } from '@/constants/theme';
import { useAppData } from '@/contexts/AppDataContext';
import { getLatestRecord } from '@/lib/status';

export default function CompareScreen() {
  const { settings, records } = useAppData();
  const last = getLatestRecord(records);
  const ideal = settings.idealPhotoUri || last?.idealPhotoUri;
  const current = settings.currentPhotoUri || last?.currentPhotoUri;

  return (
    <>
      <Stack.Screen options={{ title: '写真を比較' }} />
      <ScreenContainer scroll>
        <AppText muted style={styles.lead}>
          理想の状態といまの写真を並べて、伸び具合の目安にしてください。
        </AppText>
        <View style={styles.row}>
          <View style={styles.col}>
            {ideal ? (
              <Image source={{ uri: ideal }} style={styles.photo} />
            ) : (
              <View style={[styles.photo, styles.placeholder]}>
                <AppText muted>未設定</AppText>
              </View>
            )}
            <AppText style={styles.caption}>理想</AppText>
          </View>
          <View style={styles.col}>
            {current ? (
              <Image source={{ uri: current }} style={styles.photo} />
            ) : (
              <View style={[styles.photo, styles.placeholder]}>
                <AppText muted>未撮影</AppText>
              </View>
            )}
            <AppText style={styles.caption}>いま</AppText>
          </View>
        </View>
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  lead: { marginBottom: AppTheme.spacing.lg, lineHeight: 26 },
  row: { flexDirection: 'row', gap: AppTheme.spacing.md },
  col: { flex: 1 },
  photo: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: AppTheme.radius.md,
    backgroundColor: '#EBE6DE',
  },
  placeholder: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: AppTheme.colors.border },
  caption: { textAlign: 'center', marginTop: 8, fontWeight: '600' },
});