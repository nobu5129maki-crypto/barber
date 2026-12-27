import { ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppTheme } from '@/constants/theme';

type Props = ViewProps & {
  scroll?: boolean;
  children: React.ReactNode;
};

export function ScreenContainer({ scroll, children, style, ...rest }: Props) {
  const insets = useSafeAreaInsets();
  const paddingStyle = {
    paddingTop: insets.top + AppTheme.spacing.md,
    paddingBottom: insets.bottom + AppTheme.spacing.lg,
    paddingHorizontal: AppTheme.spacing.lg,
  };

  if (scroll) {
    return (
      <ScrollView
        style={styles.root}
        contentContainerStyle={[paddingStyle, style]}
        keyboardShouldPersistTaps="handled"
        {...rest}>
        {children}
      </ScrollView>
    );
  }

  return (
    <View style={[styles.root, paddingStyle, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppTheme.colors.background,
  },
});