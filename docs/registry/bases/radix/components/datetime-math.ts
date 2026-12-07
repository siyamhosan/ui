import {
  utcIsoToZonedLocal,
  zonedLocalToUtcIso,
} from "@/registry/bases/radix/lib/zoned-datetime";

export type Local = { y: number; mo: number; d: number; h: number; mi: number };

const num = (m: RegExpMatchArray, i: number) => Number(m[i] ?? 0);
const str = (m: RegExpMatchArray, i: number) => m[i] ?? "";

const pad = (n: number) => String(n).padStart(2, "0");

export function parseLocal(s: string | null | undefined): Local | null {
  const m = s?.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return null;
  return {
    y: num(m, 1),
    mo: num(m, 2),
    d: num(m, 3),
    h: num(m, 4),
    mi: num(m, 5),
  };
}

export function fmtLocal(l: Local): string {
  return `${l.y}-${pad(l.mo)}-${pad(l.d)}T${pad(l.h)}:${pad(l.mi)}`;
}

const naive = (l: Local) => Date.UTC(l.y, l.mo - 1, l.d, l.h, l.mi);
const fromNaive = (ms: number): Local => {
  const d = new Date(ms);
  return {
    y: d.getUTCFullYear(),
    mo: d.getUTCMonth() + 1,
    d: d.getUTCDate(),
    h: d.getUTCHours(),
    mi: d.getUTCMinutes(),
  };
};

export const addMinutes = (l: Local, n: number) =>
  fromNaive(naive(l) + n * 60_000);
export const addDays = (l: Local, n: number) => addMinutes(l, n * 1440);
export const withTime = (l: Local, h: number, mi = 0): Local => ({
  ...l,
  h,
  mi,
});
export const withDate = (
  l: Local,
  y: number,
  mo: number,
  d: number,
): Local => ({
  ...l,
  y,
  mo,
  d,
});
export const minutesBetween = (a: Local, b: Local) =>
  Math.round((naive(b) - naive(a)) / 60_000);
export const weekday = (l: Local) => new Date(naive(l)).getUTCDay();
export const compareLocal = (a: Local, b: Local) => naive(a) - naive(b);

export const isoToLocal = (iso: string | undefined, zone: string) =>
  iso ? parseLocal(utcIsoToZonedLocal(iso, zone)) : null;
export const localToIso = (l: Local, zone: string) =>
  zonedLocalToUtcIso(fmtLocal(l), zone) ?? undefined;
export const nowLocal = (zone: string) =>
  parseLocal(utcIsoToZonedLocal(new Date().toISOString(), zone)) as Local;

export const toCalendarDate = (l: Local) => new Date(l.y, l.mo - 1, l.d);

export function formatDay(l: Local, withYear = true) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
  }).format(naive(l));
}

export function formatTime(l: Local, hour12: boolean) {
  if (!hour12) return `${pad(l.h)}:${pad(l.mi)}`;
  const h = l.h % 12 === 0 ? 12 : l.h % 12;
  return `${h}:${pad(l.mi)} ${l.h < 12 ? "AM" : "PM"}`;
}

export function formatDateTime(l: Local, hour12: boolean) {
  return `${formatDay(l)} · ${formatTime(l, hour12)}`;
}

export function formatDuration(minutes: number) {
  const m = Math.abs(minutes);
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const mi = m % 60;
  return (
    [d && `${d}d`, h && `${h}h`, mi && `${mi}m`].filter(Boolean).join(" ") ||
    "0m"
  );
}

export function zoneShort(zone: string, at: Date = new Date()) {
  try {
    return (
      new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        timeZoneName: "short",
      })
        .formatToParts(at)
        .find((p) => p.type === "timeZoneName")?.value ?? zone
    );
  } catch {
    return zone;
  }
}

const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];
const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const MONTH_RE = MONTHS.join("|");
const WD_RE = WEEKDAYS.join("|");
const FILLER = new Set([
  "at",
  "on",
  "the",
  "next",
  "this",
  "of",
  "@",
  "by",
  "from",
]);

function to24(h: number, ap?: string) {
  if (!ap) return h;
  const pm = ap.startsWith("p");
  if (h === 12) return pm ? 12 : 0;
  return pm ? h + 12 : h;
}

export function parseNatural(
  raw: string,
  base: Local | null,
  now: Local,
): Local | null {
  let s = raw
    .trim()
    .toLowerCase()
    .replace(/,/g, " ")
    .replace(/(\d)t(\d)/, "$1 $2")
    .replace(/\s+/g, " ");
  if (!s) return null;
  if (s === "now") return now;

  const rel = s.match(
    /^(?:in |\+)?(\d+(?:\.\d+)?) ?(m|min|mins|minutes?|h|hrs?|hours?|d|days?|w|wks?|weeks?)$/,
  );
  if (rel) {
    const n = Number(rel[1]);
    const u = rel[2] as string;
    if (u.startsWith("m")) return addMinutes(now, Math.round(n));
    if (u.startsWith("h")) return addMinutes(now, Math.round(n * 60));
    if (u.startsWith("d")) return addDays(now, Math.round(n));
    return addDays(now, Math.round(n * 7));
  }

  let day: Local | null = null;
  let time: { h: number; mi: number } | null = null;
  const take = (re: RegExp, fn: (m: RegExpMatchArray) => void) => {
    const m = s.match(re);
    if (!m) return;
    fn(m);
    s = s.replace(m[0], " ").replace(/\s+/g, " ").trim();
  };

  take(/(\d{4})-(\d{1,2})-(\d{1,2})/, (m) => {
    day = { ...now, y: num(m, 1), mo: num(m, 2), d: num(m, 3) };
  });
  take(
    new RegExp(
      `\\b(${MONTH_RE})[a-z]*\\.? (\\d{1,2})(?:st|nd|rd|th)?(?: (\\d{4}))?\\b`,
    ),
    (m) => {
      day = {
        ...now,
        y: m[3] ? +m[3] : now.y,
        mo: MONTHS.indexOf(str(m, 1)) + 1,
        d: num(m, 2),
      };
      if (!m[3] && compareLocal(withTime(day, 23, 59), now) < 0)
        day = { ...day, y: day.y + 1 };
    },
  );
  take(
    new RegExp(
      `\\b(\\d{1,2})(?:st|nd|rd|th)? (${MONTH_RE})[a-z]*\\.?(?: (\\d{4}))?\\b`,
    ),
    (m) => {
      day = {
        ...now,
        y: m[3] ? +m[3] : now.y,
        mo: MONTHS.indexOf(str(m, 2)) + 1,
        d: num(m, 1),
      };
      if (!m[3] && compareLocal(withTime(day, 23, 59), now) < 0)
        day = { ...day, y: day.y + 1 };
    },
  );
  take(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/, (m) => {
    const yr = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : now.y;
    day = { ...now, y: yr, mo: num(m, 1), d: num(m, 2) };
  });
  take(/\btonight\b/, () => {
    day = now;
    time = { h: 20, mi: 0 };
  });
  take(/\b(?:today)\b/, () => {
    day = now;
  });
  take(/\b(?:tomorrow|tmrw|tmr)\b/, () => {
    day = addDays(now, 1);
  });
  take(/\byesterday\b/, () => {
    day = addDays(now, -1);
  });
  take(new RegExp(`\\b(${WD_RE})[a-z]*\\b`), (m) => {
    const target = WEEKDAYS.indexOf(str(m, 1));
    const diff = ((target - weekday(now) + 6) % 7) + 1; // 1..7, never today.
    day = addDays(now, diff);
  });

  take(/\b(?:end of day|eod)\b/, () => {
    time = { h: 23, mi: 59 };
  });
  take(/\bnoon\b/, () => {
    time = { h: 12, mi: 0 };
  });
  take(/\bmidnight\b/, () => {
    time = { h: 0, mi: 0 };
  });
  take(/\b(\d{1,2}):(\d{2})\s*(a|p|am|pm)?\b/, (m) => {
    time = { h: to24(num(m, 1), m[3]), mi: num(m, 2) };
  });
  take(/\b(\d{1,2})\s*(am|pm)\b/, (m) => {
    time = { h: to24(num(m, 1), m[2]), mi: 0 };
  });

  const left = s.split(" ").filter((w) => w && !FILLER.has(w));
  if (left.length) return null;
  if (!day && !time) return null;
  const t = time as { h: number; mi: number } | null;
  if (t && (t.h > 23 || t.mi > 59)) return null;
  const dd = day as Local | null;
  if (dd && (dd.mo < 1 || dd.mo > 12 || dd.d < 1 || dd.d > 31)) return null;

  const anchor = base ?? now;
  const out: Local = {
    ...(dd ?? anchor),
    h: t ? t.h : dd ? (base ? base.h : 9) : anchor.h,
    mi: t ? t.mi : dd ? (base ? base.mi : 0) : anchor.mi,
  };
  // Reject overflow like "feb 31" (naive Date would roll it over silently).
  const back = parseLocal(fmtLocal(addMinutes(out, 0)));
  if (!back || back.d !== out.d || back.mo !== out.mo) return null;
  return out;
}
