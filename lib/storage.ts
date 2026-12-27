import AsyncStorage from '@react-native-async-storage/async-storage';

import { clampIntervalWeeks } from '@/constants/interval';
import { DEFAULT_SETTINGS, type AppSettings, type HaircutRecord } from '@/types/haircut';

const KEYS = {
  settings: '@barber/settings',
  records: '@barber/records',
} as const;

export type PersistedAppData = {
  settings: AppSettings;
  records: HaircutRecord[];
};

export async function loadPersistedAppData(): Promise<PersistedAppData> {
  const [settingsRaw, recordsRaw] = await Promise.all([
    AsyncStorage.getItem(KEYS.settings),
    AsyncStorage.getItem(KEYS.records),
  ]);
  const parsedSettings = settingsRaw ? (JSON.parse(settingsRaw) as AppSettings) : null;
  return {
    settings: parsedSettings
      ? {
          ...DEFAULT_SETTINGS,
          ...parsedSettings,
          intervalWeeks: clampIntervalWeeks(
            parsedSettings.intervalWeeks ?? DEFAULT_SETTINGS.intervalWeeks,
          ),
        }
      : DEFAULT_SETTINGS,
    records: recordsRaw ? JSON.parse(recordsRaw) : [],
  };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export async function saveRecords(records: HaircutRecord[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.records, JSON.stringify(records));
}