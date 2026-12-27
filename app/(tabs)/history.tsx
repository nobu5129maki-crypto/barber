import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { AppTheme } from '@/constants/theme';
import { useAppData } from '@/contexts/AppDataContext';
import { formatJapaneseDate } from '@/lib/dates';

export default function HistoryScreen() {
  const { records } = useAppData();
  const items = [...records].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <ScreenContainer scroll>
      <AppText variant="title" style={styles.title}>
        カット履歴
      </AppText>
      <AppText muted style={styles.lead}>
        日付・写真・メモを一覧で振り返れます。
      </AppText>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <AppText variant="bodyLarge">まだ記録がありません</AppText>
          <AppText muted>ホームから「散髪を記録する」で登録しましょう。</AppText>
        </View>
      ) : (
        items.map((rec) => {
          const thumb = rec.idealPhotoUri || rec.currentPhotoUri;
          return (
            <View key={rec.id} style={styles.item}>
              {thumb ? (
                <Image source={{ uri: thumb }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumb, styles.thumbEmpty]} />
              )}
              <View style={styles.itemBody}>
                <AppText variant="bodyLarge" style={styles.itemDate}>
                  {formatJapaneseDate(rec.date)}
                </AppText>
                <AppText muted>{rec.memo || 'メモなし'}</AppText>
              </View>
            </View>
          );
        })
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontWeight: '700', marginBottom: AppTheme.spacing.sm },
  lead: { marginBottom: AppTheme.spacing.lg },
  empty: {
    backgroundColor: AppTheme.colors.surface,
    borderRadius: AppTheme.radius.lg,
    padding: AppTheme.spacing.lg,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    gap: AppTheme.spacing.sm,
  },
  item: {
    flexDirection: 'row',
    gap: AppTheme.spacing.md,
    backgroundColor: AppTheme.colors.surface,
    borderRadius: AppTheme.radius.md,
    padding: AppTheme.spacing.md,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    marginBottom: AppTheme.spacing.sm,
    alignItems: 'center',
  },
  thumb: { width: 72, height: 72, borderRadius: 10 },
  thumbEmpty: { backgroundColor: '#EBE6DE' },
  itemBody: { flex: 1 },
  itemDate: { fontWeight: '600' },
});