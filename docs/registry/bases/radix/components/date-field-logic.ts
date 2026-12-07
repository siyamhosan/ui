const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function valid(y: number, m: number, d: number): boolean {
  if (m < 1 || m > 12 || d < 1) return false;
  return d <= new Date(Date.UTC(y, m, 0)).getUTCDate();
}

const pad = (n: number, w = 2) => String(n).padStart(w, "0");

export function isIsoDate(s: string): boolean {
  const m = ISO.exec(s);
  return !!m && valid(Number(m[1]), Number(m[2]), Number(m[3]));
}

export function normalizeTypedDate(input: string): string | null {
  const t = input.trim();
  const ymd =
    /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(t) ??
    /^(\d{4})(\d{2})(\d{2})$/.exec(t);
  const dmy = ymd ? null : /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(t);
  const parts = ymd
    ? [Number(ymd[1]), Number(ymd[2]), Number(ymd[3])]
    : dmy
      ? [Number(dmy[3]), Number(dmy[2]), Number(dmy[1])]
      : null;
  if (!parts) return null;
  const [y, m, d] = parts as [number, number, number];
  return valid(y, m, d) ? `${pad(y, 4)}-${pad(m)}-${pad(d)}` : null;
}

export function rangeProblem(
  iso: string,
  min?: string,
  max?: string,
): string | null {
  if (min && iso < min) return `Pick a date on or after ${min}.`;
  if (max && iso > max) return `Pick a date on or before ${max}.`;
  return null;
}

export function sortDates(dates: readonly string[]): string[] {
  return [...new Set(dates.filter(isIsoDate))].sort();
}

export type AddDateResult =
  | { ok: true; dates: string[] }
  | { ok: false; reason: string };

export function addDate(
  dates: readonly string[],
  iso: string,
  opts: { min?: string; max?: string; maxCount?: number } = {},
): AddDateResult {
  if (!isIsoDate(iso)) return { ok: false, reason: "Enter a real date." };
  if (dates.includes(iso))
    return { ok: false, reason: `${iso} is already added.` };
  const range = rangeProblem(iso, opts.min, opts.max);
  if (range) return { ok: false, reason: range };
  if (opts.maxCount !== undefined && dates.length >= opts.maxCount)
    return { ok: false, reason: `At most ${opts.maxCount} dates.` };
  return { ok: true, dates: sortDates([...dates, iso]) };
}

export function toggleDate(
  dates: readonly string[],
  iso: string,
  opts: { min?: string; max?: string; maxCount?: number } = {},
): AddDateResult {
  if (dates.includes(iso))
    return { ok: true, dates: dates.filter((d) => d !== iso) };
  return addDate(dates, iso, opts);
}

export function isoToDate(iso: string): Date | undefined {
  if (!isIsoDate(iso)) return undefined;
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d, 12);
}

export function dateToIso(date: Date): string {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatDate(iso: string, locale = "en-GB"): string {
  const d = isoToDate(iso);
  return d
    ? d.toLocaleDateString(locale, {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : iso;
}
