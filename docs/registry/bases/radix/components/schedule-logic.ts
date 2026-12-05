import {
  addZonedDays,
  instantFromWallClock,
  startOfZonedDay,
  wallClockMs,
} from "@/registry/bases/radix/components/zone-math";

export type TimeSpan = { id: string; startsAt: string; endsAt: string };

export type PlacedSpan = {
  id: string;
  /** 0-100, from the left edge of the window. */
  left: number;
  /** 0-100, never below `MIN_WIDTH` so short spans stay clickable. */
  width: number;
  /** Starts before / ends after the visible window. */
  clippedStart: boolean;
  clippedEnd: boolean;
  /** Stack row within its lane (overlapping spans get different rows). */
  row: number;
};

export const MIN_WIDTH = 1.5;

const ms = (iso: string) => new Date(iso).getTime();

const valid = (s: TimeSpan) => ms(s.endsAt) > ms(s.startsAt);

export type CrowdedWindow = {
  from: number;
  to: number;
  /** The most spans running at once inside it. */
  count: number;
  /** Every span running somewhere inside it, in start order. */
  ids: string[];
};

export function crowdedWindows(
  spans: readonly TimeSpan[],
  min: number,
): { peak: number; windows: CrowdedWindow[] } {
  const list = spans.filter(valid);
  // Ends sort before starts at the same instant, so touching spans never meet.
  const events = list
    .flatMap((s) => [
      { at: ms(s.startsAt), start: true, id: s.id },
      { at: ms(s.endsAt), start: false, id: s.id },
    ])
    .sort((a, b) => a.at - b.at || Number(a.start) - Number(b.start));
  const active = new Set<string>();
  const windows: CrowdedWindow[] = [];
  let open: { from: number; count: number; ids: Set<string> } | null = null;
  let peak = 0;
  for (const e of events) {
    if (e.start) active.add(e.id);
    else active.delete(e.id);
    peak = Math.max(peak, active.size);
    if (active.size >= min) {
      open ??= { from: e.at, count: 0, ids: new Set() };
      open.count = Math.max(open.count, active.size);
      for (const id of active) open.ids.add(id);
    } else if (open) {
      const ids = open.ids;
      // A hand-over (one ends as another starts) keeps one stretch.
      const prev = windows[windows.length - 1];
      const joined = prev !== undefined && prev.to === open.from;
      if (joined) {
        windows.pop();
        for (const id of prev.ids) ids.add(id);
      }
      windows.push({
        from: joined ? prev.from : open.from,
        to: e.at,
        count: joined ? Math.max(prev.count, open.count) : open.count,
        ids: list.filter((s) => ids.has(s.id)).map((s) => s.id),
      });
      open = null;
    }
  }
  return { peak, windows };
}

export function findConflicts(
  spans: readonly TimeSpan[],
  min = 3,
): Set<string> {
  return new Set(crowdedWindows(spans, min).windows.flatMap((w) => w.ids));
}

// Overlapping spans get separate stack rows instead of hiding each other.
export function placeSpans(
  spans: readonly TimeSpan[],
  windowStart: string,
  windowEnd: string,
): PlacedSpan[] {
  const w0 = ms(windowStart);
  const w1 = ms(windowEnd);
  const total = w1 - w0;
  if (!(total > 0)) return [];
  const rowEnds: number[] = [];
  return spans
    .filter(valid)
    .filter((s) => ms(s.endsAt) > w0 && ms(s.startsAt) < w1)
    .sort((a, b) => ms(a.startsAt) - ms(b.startsAt))
    .map((s) => {
      const start = Math.max(ms(s.startsAt), w0);
      const end = Math.min(ms(s.endsAt), w1);
      const left = ((start - w0) / total) * 100;
      const width = Math.max(((end - start) / total) * 100, MIN_WIDTH);
      let row = rowEnds.findIndex((e) => e <= start);
      if (row === -1) row = rowEnds.length;
      rowEnds[row] = end;
      return {
        id: s.id,
        left: Math.min(left, 100 - MIN_WIDTH),
        width,
        clippedStart: ms(s.startsAt) < w0,
        clippedEnd: ms(s.endsAt) > w1,
        row,
      };
    });
}

export function nowPercent(
  nowMs: number,
  windowStart: string,
  windowEnd: string,
): number | null {
  const w0 = ms(windowStart);
  const w1 = ms(windowEnd);
  if (!(nowMs >= w0 && nowMs <= w1) || !(w1 > w0)) return null;
  return ((nowMs - w0) / (w1 - w0)) * 100;
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const STEPS_H = [1, 2, 3, 4, 6, 12, 24];

export type AxisTick = { atMs: number; percent: number };

export function axisTicks(
  windowStart: string,
  windowEnd: string,
  timeZone: string,
  maxTicks = 8,
): AxisTick[] {
  const w0 = ms(windowStart);
  const w1 = ms(windowEnd);
  const total = w1 - w0;
  if (!(total > 0) || !(maxTicks >= 1)) return [];
  const hourStep = STEPS_H.find((h) => total / (h * HOUR) <= maxTicks);
  const out: AxisTick[] = [];
  const push = (t: number) => {
    if (t >= w0 && t <= w1)
      out.push({ atMs: t, percent: ((t - w0) / total) * 100 });
  };
  if (hourStep !== undefined) {
    const step = hourStep * HOUR;
    const wall0 = wallClockMs(w0, timeZone);
    for (let wall = Math.ceil(wall0 / step) * step; ; wall += step) {
      const t = instantFromWallClock(wall, timeZone);
      if (t > w1) break;
      push(t);
    }
    return out;
  }
  const days = Math.max(1, Math.ceil(total / DAY / maxTicks));
  const first = startOfZonedDay(w0, timeZone);
  const anchor = first >= w0 ? first : addZonedDays(w0, 1, timeZone);
  for (let k = 0; ; k += days) {
    const t = addZonedDays(anchor, k, timeZone);
    if (t > w1) break;
    push(t);
  }
  return out;
}

export function overlappingIds(
  spans: readonly TimeSpan[],
  id: string,
): string[] {
  const self = spans.find((s) => s.id === id);
  if (!self || !valid(self)) return [];
  return spans
    .filter(
      (o) =>
        o.id !== id &&
        valid(o) &&
        ms(self.startsAt) < ms(o.endsAt) &&
        ms(o.startsAt) < ms(self.endsAt),
    )
    .map((o) => o.id);
}

export function spanDuration(span: TimeSpan): string {
  if (!valid(span)) return "";
  const mins = Math.round((ms(span.endsAt) - ms(span.startsAt)) / 60_000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export type DayMinutes = { from: number; to: number };

export function dayMinutes(span: TimeSpan, timeZone: string): DayMinutes {
  const start = ms(span.startsAt);
  const from = (wallClockMs(start, timeZone) % DAY) / 60_000;
  return { from, to: from + (ms(span.endsAt) - start) / 60_000 };
}

export type DayAxis = {
  segments: DayMinutes[];
  breakMin: number;
  total: number;
};

export function dayAxis(
  spans: readonly DayMinutes[],
  { step = 15, maxGap = 30, breakMin = 20 } = {},
): DayAxis | null {
  const rounded = spans
    .filter((s) => s.to > s.from)
    .map((s) => ({
      from: Math.floor(s.from / step) * step,
      to: Math.ceil(s.to / step) * step,
    }))
    .sort((a, b) => a.from - b.from);
  const segments: DayMinutes[] = [];
  for (const s of rounded) {
    const last = segments[segments.length - 1];
    if (last && s.from - last.to <= maxGap) last.to = Math.max(last.to, s.to);
    else segments.push({ ...s });
  }
  if (segments.length === 0) return null;
  const total =
    segments.reduce((n, s) => n + s.to - s.from, 0) +
    (segments.length - 1) * breakMin;
  return { segments, breakMin, total };
}

function axisOffset(minute: number, axis: DayAxis): number {
  let at = 0;
  for (const [i, s] of axis.segments.entries()) {
    if (minute <= s.to) {
      return at + Math.max(0, minute - s.from);
    }
    at += s.to - s.from;
    const next = axis.segments[i + 1];
    if (!next) return at;
    if (minute < next.from) {
      return at + ((minute - s.to) / (next.from - s.to)) * axis.breakMin;
    }
    at += axis.breakMin;
  }
  return at;
}

export function dayAxisPercent(minute: number, axis: DayAxis): number {
  return axis.total > 0 ? (axisOffset(minute, axis) / axis.total) * 100 : 0;
}

export function dayAxisMarks(axis: DayAxis): {
  ticks: { minute: number; percent: number }[];
  breaks: { percent: number; width: number }[];
} {
  const ticks: { minute: number; percent: number }[] = [];
  for (const s of axis.segments) {
    const hours = [];
    for (let h = Math.ceil(s.from / 60) * 60; h <= s.to; h += 60) hours.push(h);
    for (const minute of [s.from, ...hours.filter((h) => h !== s.from)]) {
      ticks.push({ minute, percent: dayAxisPercent(minute, axis) });
    }
  }
  const width = (axis.breakMin / axis.total) * 100;
  const breaks = axis.segments.slice(0, -1).map((before) => ({
    percent: dayAxisPercent(before.to, axis) + width / 2,
    width,
  }));
  return { ticks, breaks };
}

export function placeOnDayAxis(
  spans: readonly ({ id: string } & DayMinutes)[],
  axis: DayAxis,
): PlacedSpan[] {
  const rowEnds: number[] = [];
  return spans
    .filter((s) => s.to > s.from)
    .sort((a, b) => a.from - b.from)
    .map((s) => {
      const left = dayAxisPercent(s.from, axis);
      const width = Math.max(dayAxisPercent(s.to, axis) - left, MIN_WIDTH);
      let row = rowEnds.findIndex((e) => e <= s.from);
      if (row === -1) row = rowEnds.length;
      rowEnds[row] = s.to;
      return {
        id: s.id,
        left: Math.min(left, 100 - MIN_WIDTH),
        width,
        clippedStart: false,
        clippedEnd: false,
        row,
      };
    });
}

export function clockLabel(minute: number): string {
  const m = ((Math.round(minute) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, "0");
  return `${h % 12 === 0 ? 12 : h % 12}:${mm} ${h < 12 ? "AM" : "PM"}`;
}

export function timeSpanText(a: string, b: string): string {
  // Intl puts a narrow no-break space before AM / PM.
  const suffix = /\s?[AP]M$/i;
  const sa = a.match(suffix)?.[0];
  const sb = b.match(suffix)?.[0];
  return sa && sb && sa.trim() === sb.trim()
    ? `${a.slice(0, -sa.length)}–${b}`
    : `${a}–${b}`;
}

export type DayPhase = "night" | "sunrise" | "day" | "sunset";

const MIN_PER_DAY = 1440;
const wrap = (minute: number) =>
  ((minute % MIN_PER_DAY) + MIN_PER_DAY) % MIN_PER_DAY;

export function dayPhase(minute: number): DayPhase {
  const m = wrap(minute);
  if (m < 5 * 60) return "night";
  if (m < 7 * 60) return "sunrise";
  if (m < 17 * 60) return "day";
  if (m < 19 * 60) return "sunset";
  return "night";
}

export function skyMarker(
  minute: number,
): "sunrise" | "noon" | "sunset" | "midnight" | null {
  const m = wrap(Math.round(minute));
  if (m === 360) return "sunrise";
  if (m === 720) return "noon";
  if (m === 1080) return "sunset";
  if (m === 0) return "midnight";
  return null;
}

export type SkyRange = {
  fromPercent: number;
  toPercent: number;
  from: number;
  to: number;
};

export function skyStops(
  ranges: readonly SkyRange[],
): { percent: number; phase: DayPhase }[] {
  const stops: { percent: number; phase: DayPhase }[] = [];
  for (const r of ranges) {
    if (!(r.to > r.from)) continue;
    const at = (minute: number) =>
      r.fromPercent +
      ((minute - r.from) / (r.to - r.from)) * (r.toPercent - r.fromPercent);
    stops.push({ percent: r.fromPercent, phase: dayPhase(r.from) });
    for (let h = Math.floor(r.from / 60) * 60 + 60; h < r.to; h += 60)
      stops.push({ percent: at(h), phase: dayPhase(h) });
    stops.push({ percent: r.toPercent, phase: dayPhase(r.to) });
  }
  return stops;
}

export function skyGradient(
  stops: readonly { percent: number; phase: DayPhase }[],
): string | undefined {
  if (stops.length === 0) return undefined;
  const parts = stops.map((s) => `var(--sky-${s.phase}) ${s.percent}%`);
  return `linear-gradient(to right, ${parts.join(", ")})`;
}
