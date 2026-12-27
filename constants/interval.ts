/** よく使う間隔（週）— 自由入力は別途 1〜52 週 */
export const INTERVAL_WEEK_PRESETS = [3, 4, 5, 6, 8, 10, 12, 16, 20] as const;

export const INTERVAL_WEEKS_MIN = 1;
export const INTERVAL_WEEKS_MAX = 52;

export function clampIntervalWeeks(value: number): number {
  if (!Number.isFinite(value)) return 4;
  return Math.min(INTERVAL_WEEKS_MAX, Math.max(INTERVAL_WEEKS_MIN, Math.round(value)));
}

export function isPresetIntervalWeeks(weeks: number): boolean {
  return (INTERVAL_WEEK_PRESETS as readonly number[]).includes(weeks);
}