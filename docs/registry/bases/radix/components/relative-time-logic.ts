const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

// Future or invalid instants return null so callers can fall back.
export function compactAge(
  value: string | number | Date,
  now: Date,
): string | null {
  const ms = now.getTime() - new Date(value).getTime();
  if (!Number.isFinite(ms) || ms < 0) return null;
  if (ms < MIN) return "now";
  if (ms < HOUR) return `${Math.floor(ms / MIN)}m`;
  if (ms < DAY) return `${Math.floor(ms / HOUR)}h`;
  if (ms < 7 * DAY) return `${Math.floor(ms / DAY)}d`;
  return `${Math.floor(ms / (7 * DAY))}w`;
}

export function agoText(
  value: string | number | Date,
  now: Date,
): string | null {
  const age = compactAge(value, now);
  if (age === null) return null;
  return age === "now" ? "just now" : `${age} ago`;
}

export type TimeDetails = {
  /** "3h ago", "in 2h" or "just now". */
  relative: string;
  /** Exact time in `zone` (the viewer's zone when omitted), with zone name. */
  local: string;
  /** Exact time in UTC, with zone name. */
  utc: string;
  /** ISO 8601, for machine use and copying. */
  iso: string;
};

const exact = (d: Date, timeZone?: string) =>
  new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
    timeZone,
  }).format(d);

export function timeDetails(
  value: string | number | Date,
  now: Date,
  zone?: string,
): TimeDetails | null {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const past = agoText(d, now);
  const ahead = past === null ? compactAge(now, d) : null;
  return {
    relative:
      past ?? (ahead ? `in ${ahead === "now" ? "moments" : ahead}` : ""),
    local: exact(d, zone),
    utc: exact(d, "UTC"),
    iso: d.toISOString(),
  };
}
