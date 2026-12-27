import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { scheduleNextHaircutReminder } from '@/lib/notifications';
import { loadPersistedAppData, saveRecords, saveSettings } from '@/lib/storage';
import { DEFAULT_SETTINGS, type AppSettings, type HaircutRecord } from '@/types/haircut';

type AppDataContextValue = {
  hydrated: boolean;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  records: HaircutRecord[];
  addRecord: (record: HaircutRecord) => Promise<void>;
  persistSettings: (next: AppSettings) => Promise<void>;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [records, setRecords] = useState<HaircutRecord[]>([]);

  useEffect(() => {
    loadPersistedAppData().then((data) => {
      setSettings(data.settings);
      setRecords(data.records);
      setHydrated(true);
    });
  }, []);

  const persistSettings = useCallback(async (next: AppSettings) => {
    setSettings(next);
    await saveSettings(next);
    const last = [...records].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
    await scheduleNextHaircutReminder(next, last?.date ?? next.lastHaircutDate);
  }, [records]);

  const addRecord = useCallback(
    async (record: HaircutRecord) => {
      const persisted = await loadPersistedAppData();
      const nextRecords = [...persisted.records, record];
      await saveRecords(nextRecords);
      setRecords(nextRecords);
      const nextSettings: AppSettings = {
        ...persisted.settings,
        lastHaircutDate: record.date,
        idealPhotoUri: record.idealPhotoUri ?? persisted.settings.idealPhotoUri,
      };
      await saveSettings(nextSettings);
      setSettings(nextSettings);
      await scheduleNextHaircutReminder(nextSettings, record.date);
    },
    [],
  );

  const value = useMemo(
    () => ({ hydrated, settings, setSettings, records, addRecord, persistSettings }),
    [hydrated, settings, records, addRecord, persistSettings],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}