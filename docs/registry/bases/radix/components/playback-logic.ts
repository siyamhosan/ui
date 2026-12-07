export const DEFAULT_RATES = [0.5, 1, 1.5, 2] as const;

export function formatClock(sec: number): string {
  const s = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

export function clampSeek(sec: number, duration: number): number {
  if (!(duration > 0)) return 0;
  return Math.min(Math.max(sec, 0), duration);
}

export function nextRate(current: number, rates: readonly number[]): number {
  const i = rates.indexOf(current);
  return rates[(i + 1) % rates.length] ?? current;
}

export function formatRate(rate: number): string {
  return `${rate}×`;
}

export function markerPercent(atSec: number, duration: number): number {
  if (!(duration > 0)) return 0;
  return (clampSeek(atSec, duration) / duration) * 100;
}
