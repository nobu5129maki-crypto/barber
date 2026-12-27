export type HaircutRecord = {
  id: string;
  date: string; // ISO date (YYYY-MM-DD)
  idealPhotoUri?: string;
  currentPhotoUri?: string;
  memo?: string;
};

export type AppSettings = {
  intervalWeeks: number;
  idealPhotoUri?: string;
  /** 伸び確認用（履歴には載せない） */
  currentPhotoUri?: string;
  lastHaircutDate?: string;
  notifyEnabled: boolean;
  notifyHour: number;
  notifyMinute: number;
};

export const DEFAULT_SETTINGS: AppSettings = {
  intervalWeeks: 4,
  notifyEnabled: true,
  notifyHour: 9,
  notifyMinute: 0,
};