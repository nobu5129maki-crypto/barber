import { addWeeks, differenceInCalendarDays, formatISO, parseISO, startOfToday } from 'date-fns';

import type { AppSettings, HaircutRecord } from '@/types/haircut';
import { formatJapaneseDate, formatNextTargetLabel } from '@/lib/dates';

export type HaircutStatus =
  | { kind: 'empty'; message: string }
  | {
      kind: 'ok' | 'soon' | 'over';
      message: string;
      last: HaircutRecord;
      nextDate: Date;
      daysRemaining: number;
      progressRatio: number;
      nextLabel: string;
      lastLabel: string;
    };

export function getLatestRecord(records: HaircutRecord[]): HaircutRecord | null {
  if (!records.length) return null;
  return [...records].sort((a, b) => (a.date < b.date ? 1 : -1))[0] ?? null;
}

export function computeHaircutStatus(settings: AppSettings, records: HaircutRecord[]): HaircutStatus {
  const last = getLatestRecord(records);
  if (!last) {
    return {
      kind: 'empty',
      message: 'まだ散髪の記録がありません。下のボタンから登録しましょう。',
    };
  }

  const nextDate = addWeeks(parseISO(last.date), settings.intervalWeeks);
  const today = startOfToday();
  const daysRemaining = differenceInCalendarDays(nextDate, today);
  const totalDays = settings.intervalWeeks * 7;
  const elapsed = differenceInCalendarDays(today, parseISO(last.date));
  const progressRatio = Math.min(1, Math.max(0, elapsed / totalDays));

  let kind: 'ok' | 'soon' | 'over' = 'ok';
  let message = '余裕があります。理想の写真と見比べて伸びをチェックしましょう。';

  if (daysRemaining < 0) {
    kind = 'over';
    message = '目安日を過ぎています。そろそろ散髪のタイミングかもしれません。';
  } else if (daysRemaining <= 7 || progressRatio >= 0.75) {
    kind = 'soon';
    message = 'そろそろ行きどきです。現在の写真を撮って、理想と比較してみましょう。';
  }

  return {
    kind,
    message,
    last,
    nextDate,
    daysRemaining,
    progressRatio,
    nextLabel: formatNextTargetLabel(nextDate),
    lastLabel: formatJapaneseDate(last.date),
  };
}

export function isoToday(): string {
  return formatISO(startOfToday(), { representation: 'date' });
}