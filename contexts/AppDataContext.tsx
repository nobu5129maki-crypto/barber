import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { deleteLocalImageIfExists } from '@/lib/persistImage';
import { scheduleNextHaircutReminder } from '@/lib/notifications';
import { settingsAfterRecordsChange } from '@/lib/records';
import { loadPersistedAppData, saveRecords, saveSettings } from '@/lib/storage';
import { DEFAULT_SETTINGS, type AppSettings, type HaircutRecord } from '@/types/haircut';

type AppDataContextValue = {
  hydrated: boolean;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  records: HaircutRecord[];
  addRecord: (record: HaircutRecord) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  updateCurrentPhoto: (uri: string | undefined) => Promise<void>;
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

  const deleteRecord = useCallback(async (id: string) => {
    const persisted = await loadPersistedAppData();
    const target = persisted.records.find((r) => r.id === id);
    if (!target) return;

    const nextRecords = persisted.records.filter((r) => r.id !== id);
    await saveRecords(nextRecords);
    setRecords(nextRecords);

    const nextSettings = settingsAfterRecordsChange(persisted.settings, nextRecords);
    await saveSettings(nextSettings);
    setSettings(nextSettings);

    const last = nextRecords.length
      ? [...nextRecords].sort((a, b) => (a.date < b.date ? 1 : -1))[0]
      : undefined;
    await scheduleNextHaircutReminder(nextSettings, last?.date);

    await deleteLocalImageIfExists(target.idealPhotoUri);
    await deleteLocalImageIfExists(target.currentPhotoUri);
  }, []);

  const updateCurrentPhoto = useCallback(async (uri: string | undefined) => {
    const persisted = await loadPersistedAppData();
    const prev = persisted.settings.currentPhotoUri;
    const next: AppSettings = { ...persisted.settings, currentPhotoUri: uri };
    await saveSettings(next);
    setSettings(next);
    if (prev && prev !== uri) await deleteLocalImageIfExists(prev);
  }, []);

  const value = useMemo(
    () => ({
      hydrated,
      settings,
      setSettings,
      records,
      addRecord,
      deleteRecord,
      updateCurrentPhoto,
      persistSettings,
    }),
    [hydrated, settings, records, addRecord, deleteRecord, updateCurrentPhoto, persistSettings],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}