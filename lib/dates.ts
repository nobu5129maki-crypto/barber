import { addWeeks, differenceInCalendarDays, format, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';

export function formatJapaneseDate(isoDate: string): string {
  return format(parseISO(isoDate), 'yyyy年M月d日（EEE）', { locale: ja });
}

export function computeNextTargetDate(lastDateIso: string, intervalWeeks: number): Date {
  return addWeeks(parseISO(lastDateIso), intervalWeeks);
}

export function daysUntil(target: Date, from: Date = new Date()): number {
  return differenceInCalendarDays(target, from);
}

export function formatNextTargetLabel(target: Date): string {
  return format(target, 'M月d日', { locale: ja });
}