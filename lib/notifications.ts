import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { addWeeks, parseISO } from 'date-fns';

import type { AppSettings } from '@/types/haircut';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleNextHaircutReminder(
  settings: AppSettings,
  lastHaircutDateIso?: string,
): Promise<void> {
  if (Platform.OS === 'web' || !settings.notifyEnabled || !lastHaircutDateIso) return;
  const ok = await ensureNotificationPermissions();
  if (!ok) return;

  await Notifications.cancelAllScheduledNotificationsAsync();

  const triggerDate = addWeeks(parseISO(lastHaircutDateIso), settings.intervalWeeks);
  triggerDate.setHours(settings.notifyHour, settings.notifyMinute, 0, 0);
  if (triggerDate.getTime() <= Date.now()) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '散髪サポート',
      body: '次の散髪の目安日です。理想の写真と見比べてみましょう。',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
    },
  });
}