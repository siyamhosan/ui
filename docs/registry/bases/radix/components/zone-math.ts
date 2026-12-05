const fmtCache = new Map<string, Intl.DateTimeFormat>();

function fmt(timeZone: string): Intl.DateTimeFormat {
  let f = fmtCache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });
    fmtCache.set(timeZone, f);
  }
  return f;
}

export function wallClockMs(atMs: number, timeZone: string): number {
  const p = fmt(timeZone).formatToParts(new Date(atMs));
  const n = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  return Date.UTC(
    n("year"),
    n("month") - 1,
    n("day"),
    n("hour") % 24,
    n("minute"),
    n("second"),
  );
}

export function zoneOffsetMs(atMs: number, timeZone: string): number {
  return wallClockMs(atMs, timeZone) - Math.floor(atMs / 1000) * 1000;
}

export function instantFromWallClock(wallMs: number, timeZone: string): number {
  let t = wallMs - zoneOffsetMs(wallMs, timeZone);
  t = wallMs - zoneOffsetMs(t, timeZone);
  return t;
}

const DAY_MS = 86_400_000;

export function zonedDayKey(atMs: number, timeZone: string): string {
  return new Date(wallClockMs(atMs, timeZone)).toISOString().slice(0, 10);
}

export function startOfZonedDay(atMs: number, timeZone: string): number {
  const wall = wallClockMs(atMs, timeZone);
  return instantFromWallClock(Math.floor(wall / DAY_MS) * DAY_MS, timeZone);
}

export function addZonedDays(
  atMs: number,
  days: number,
  timeZone: string,
): number {
  const wall = wallClockMs(atMs, timeZone);
  const midnight = Math.floor(wall / DAY_MS) * DAY_MS;
  return instantFromWallClock(midnight + days * DAY_MS, timeZone);
}
