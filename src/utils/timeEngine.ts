// Simulated Time Engine for streaks, energy/heart regen, league resets, and word strength decay

export const ENERGY_MAX = 25;
export const ENERGY_REGEN_MS = 30 * 60 * 1000; // 1 energy per 30 min
export const HEARTS_MAX = 5;
export const HEART_REGEN_MS = 5 * 60 * 60 * 1000; // 1 heart per 5 hours

export function getEffectiveNow(devDayOffset = 0): number {
  return Date.now() + devDayOffset * 24 * 60 * 60 * 1000;
}

export function formatDateKey(epochMs: number): string {
  const d = new Date(epochMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDayOffsetDateKey(devDayOffset = 0, deltaDays = 0): string {
  return formatDateKey(getEffectiveNow(devDayOffset + deltaDays));
}

export function getLast7DayKeys(endDateKey: string): string[] {
  const end = new Date(`${endDateKey}T00:00:00Z`);
  const keys: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(end.getTime() - i * 24 * 60 * 60 * 1000);
    keys.push(d.toISOString().slice(0, 10));
  }
  return keys;
}

export function diffDays(dateA: string, dateB: string): number {
  const a = new Date(`${dateA}T00:00:00Z`).getTime();
  const b = new Date(`${dateB}T00:00:00Z`).getTime();
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

export function getIsoWeekKey(epochMs: number): string {
  const d = new Date(epochMs);
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getMsUntilNextMonday(epochMs: number): number {
  const d = new Date(epochMs);
  const day = d.getDay(); // 0=Sun, 1=Mon
  const daysUntilMon = day === 0 ? 1 : 8 - day;
  const nextMon = new Date(d);
  nextMon.setDate(d.getDate() + daysUntilMon);
  nextMon.setHours(0, 0, 0, 0);
  return Math.max(0, nextMon.getTime() - epochMs);
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hrs = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (days > 0) return `${days}k ${hrs}s`;
  if (hrs > 0) return `${hrs}s ${String(mins).padStart(2, '0')}d`;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculateDecayedStrength(
  baseStrength: number,
  lastReviewedAt: number,
  nowMs: number
): number {
  const elapsedDays = Math.max(0, (nowMs - lastReviewedAt) / (24 * 60 * 60 * 1000));
  const decay = Math.floor(elapsedDays * 8);
  return Math.max(15, Math.min(100, baseStrength - decay));
}

export function reconcileRegenCounter(
  current: number,
  max: number,
  nextTs: number | null,
  regenIntervalMs: number,
  nowMs: number
): { value: number; nextTimestamp: number | null } {
  if (current >= max) return { value: max, nextTimestamp: null };
  if (!nextTs) return { value: current, nextTimestamp: nowMs + regenIntervalMs };
  if (nowMs < nextTs) return { value: current, nextTimestamp: nextTs };

  const elapsedAfterFirst = nowMs - nextTs;
  const gained = 1 + Math.floor(elapsedAfterFirst / regenIntervalMs);
  const updated = Math.min(max, current + gained);
  if (updated >= max) {
    return { value: max, nextTimestamp: null };
  }
  const rem = elapsedAfterFirst % regenIntervalMs;
  return { value: updated, nextTimestamp: nowMs + (regenIntervalMs - rem) };
}
