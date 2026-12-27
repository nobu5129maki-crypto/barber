import type { AppSettings, HaircutRecord } from '@/types/haircut';
import { getLatestRecord } from '@/lib/status';

export function latestIdealPhotoUri(records: HaircutRecord[]): string | undefined {
  const sorted = [...records].sort((a, b) => (a.date < b.date ? 1 : -1));
  for (const rec of sorted) {
    if (rec.idealPhotoUri) return rec.idealPhotoUri;
  }
  return undefined;
}

/** 記録削除後に settings を整合させる */
export function settingsAfterRecordsChange(
  settings: AppSettings,
  records: HaircutRecord[],
): AppSettings {
  if (!records.length) {
    return {
      ...settings,
      lastHaircutDate: undefined,
      idealPhotoUri: undefined,
    };
  }
  const last = getLatestRecord(records);
  if (!last) {
    return { ...settings, lastHaircutDate: undefined, idealPhotoUri: undefined };
  }
  return {
    ...settings,
    lastHaircutDate: last.date,
    idealPhotoUri: last.idealPhotoUri ?? latestIdealPhotoUri(records),
  };
}