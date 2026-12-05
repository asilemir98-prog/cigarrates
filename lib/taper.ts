import type { Profile } from './types';

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${mm}-${dd}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function daysBetween(fromKey: string, toKey: string): number {
  const ms = parseKey(toKey).getTime() - parseKey(fromKey).getTime();
  return Math.max(0, Math.round(ms / 86400000));
}

/**
 * Long-term tapering curve: a fixed daily percentage drop, compounded weekly.
 * Day 0 equals the user's baseline; the target gently declines from there.
 */
export function curveTarget(baseline: number, weeklyReduction: number, dayIndex: number): number {
  if (dayIndex <= 0) return baseline;
  const raw = baseline * Math.pow(1 - weeklyReduction / 100, dayIndex / 7);
  return Math.max(0, Math.round(raw));
}

export function targetForDate(
  profile: Profile,
  overrides: Record<string, number>,
  dateKeyStr: string,
): number {
  const override = overrides[dateKeyStr];
  if (override !== undefined) return override;
  const dayIndex = daysBetween(profile.start_date, dateKeyStr);
  return curveTarget(profile.baseline_per_day, profile.weekly_reduction, dayIndex);
}

/**
 * Adaptive pacing: after a day above target, ease the next 7 days from the
 * amount actually smoked back toward the long-term curve — without guilt,
 * the targets simply soften and re-descend.
 */
export function recalibrateWeek(
  profile: Profile,
  overrides: Record<string, number>,
  todayKeyStr: string,
  actualToday: number,
): Record<string, number> {
  const todayIndex = daysBetween(profile.start_date, todayKeyStr);
  const anchorIndex = todayIndex + 7;
  const anchor = curveTarget(profile.baseline_per_day, profile.weekly_reduction, anchorIndex);
  const next = { ...overrides };
  for (let i = 1; i <= 7; i++) {
    const blend = actualToday + ((anchor - actualToday) * i) / 7;
    const d = parseKey(todayKeyStr);
    d.setDate(d.getDate() + i);
    next[dateKey(d)] = Math.max(0, Math.round(blend));
  }
  return next;
}
