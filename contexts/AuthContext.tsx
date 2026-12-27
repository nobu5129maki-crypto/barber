import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import { BARBER_AUTH_VERIFY_URL } from '@/constants/api';

const KEY_ID = 'barber_login_id';
const KEY_PASS = 'barber_password';

type AuthContextValue = {
  ready: boolean;
  authenticated: boolean;
  login: (loginId: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function getStoredCredentials(): Promise<{ id: string | null; pass: string | null }> {
  if (Platform.OS === 'web') {
    return {
      id: await AsyncStorage.getItem(KEY_ID),
      pass: await AsyncStorage.getItem(KEY_PASS),
    };
  }
  return {
    id: await SecureStore.getItemAsync(KEY_ID),
    pass: await SecureStore.getItemAsync(KEY_PASS),
  };
}

async function storeCredentials(loginId: string, password: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(KEY_ID, loginId);
    await AsyncStorage.setItem(KEY_PASS, password);
    return;
  }
  await SecureStore.setItemAsync(KEY_ID, loginId);
  await SecureStore.setItemAsync(KEY_PASS, password);
}

async function clearCredentials(): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.multiRemove([KEY_ID, KEY_PASS]);
    return;
  }
  await SecureStore.deleteItemAsync(KEY_ID);
  await SecureStore.deleteItemAsync(KEY_PASS);
}

async function verifyRemote(loginId: string, password: string): Promise<void> {
  const res = await fetch(BARBER_AUTH_VERIFY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login_id: loginId, password }),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'ログインに失敗しました');
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { id, pass } = await getStoredCredentials();
        if (id && pass) {
          await verifyRemote(id, pass);
          if (!cancelled) setAuthenticated(true);
        }
      } catch {
        if (!cancelled) setAuthenticated(false);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (loginId: string, password: string) => {
    await verifyRemote(loginId, password);
    await storeCredentials(loginId, password);
    setAuthenticated(true);
  }, []);

  const logout = useCallback(async () => {
    await clearCredentials();
    setAuthenticated(false);
  }, []);

  const value = useMemo(
    () => ({ ready, authenticated, login, logout }),
    [ready, authenticated, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}