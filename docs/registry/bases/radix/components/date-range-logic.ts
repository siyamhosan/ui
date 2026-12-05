export type RangePreset = "24h" | "7d" | "30d";
export type IsoRange = { start?: string; end?: string };

const HOUR = 3_600_000;
const PRESET_MS: Record<RangePreset, number> = {
  "24h": 24 * HOUR,
  "7d": 7 * 24 * HOUR,
  "30d": 30 * 24 * HOUR,
};
export const PRESET_LABEL: Record<RangePreset, string> = {
  "24h": "Last 24 hours",
  "7d": "Last 7 days",
  "30d": "Last 30 days",
};

export function presetRange(
  preset: RangePreset,
  now: Date,
): Required<IsoRange> {
  return {
    start: new Date(now.getTime() - PRESET_MS[preset]).toISOString(),
    end: now.toISOString(),
  };
}

export function matchPreset(range: IsoRange, now: Date): RangePreset | null {
  if (!range.start || !range.end) return null;
  const s = Date.parse(range.start);
  const e = Date.parse(range.end);
  if (Number.isNaN(s) || Number.isNaN(e)) return null;
  if (Math.abs(now.getTime() - e) > 5 * 60_000) return null;
  const span = e - s;
  for (const p of Object.keys(PRESET_MS) as RangePreset[]) {
    if (Math.abs(span - PRESET_MS[p]) <= 60_000) return p;
  }
  return null;
}

export function rangeError(range: IsoRange): string | null {
  if (!range.start || !range.end) return null;
  return Date.parse(range.start) > Date.parse(range.end)
    ? "Start must be before end"
    : null;
}
