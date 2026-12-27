import { useState } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';

import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { AppTheme } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      await login(loginId.trim(), password);
      router.replace('/(tabs)');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'ログインに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenContainer scroll>
        <Image source={require('@/assets/images/icon.png')} style={styles.icon} />
        <AppText variant="hero" style={styles.title}>
          散髪サポート
        </AppText>
        <AppText muted style={styles.lead}>
          お渡ししたログインIDとパスワードを入力してください。成功すると端末に保存します。
        </AppText>

        <View style={styles.card}>
          <AppText style={styles.label}>ログインID</AppText>
          <TextInput
            value={loginId}
            onChangeText={setLoginId}
            autoCapitalize="none"
            style={styles.input}
            textContentType="username"
          />
          <AppText style={styles.label}>パスワード</AppText>
          <View style={styles.passwordRow}>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              style={[styles.input, styles.passwordInput]}
              textContentType="password"
            />
            <Pressable onPress={() => setShowPassword((v) => !v)} style={styles.toggle}>
              <AppText style={styles.toggleText}>{showPassword ? '隠す' : '表示'}</AppText>
            </Pressable>
          </View>
          {error ? <AppText style={styles.error}>{error}</AppText> : null}
          <PrimaryButton label={loading ? '確認中…' : 'ログイン'} onPress={onSubmit} />
        </View>
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  icon: { width: 96, height: 96, borderRadius: 22, alignSelf: 'center', marginBottom: AppTheme.spacing.md },
  title: { textAlign: 'center', fontWeight: '700' },
  lead: { textAlign: 'center', marginBottom: AppTheme.spacing.lg, lineHeight: 26 },
  card: {
    backgroundColor: AppTheme.colors.surface,
    borderRadius: AppTheme.radius.lg,
    padding: AppTheme.spacing.lg,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    gap: AppTheme.spacing.sm,
  },
  label: { fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: AppTheme.radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: AppTheme.fontSize.body,
    marginBottom: AppTheme.spacing.sm,
  },
  passwordRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  passwordInput: { flex: 1, marginBottom: 0 },
  toggle: { minHeight: AppTheme.minTouchSize, justifyContent: 'center', paddingHorizontal: 8 },
  toggleText: { color: AppTheme.colors.primary, fontWeight: '600', fontSize: AppTheme.fontSize.body },
  error: { color: AppTheme.colors.danger, fontWeight: '600' },
});