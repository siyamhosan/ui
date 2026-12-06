export type RangePreset = "24h" | "7d" | "30d";
export type RangePresetItem = { value: string; label: string; ms: number };
export type IsoRange = { start?: string; end?: string };

const HOUR = 3_600_000;
const BUILT_IN: Record<RangePreset, RangePresetItem> = {
  "24h": { value: "24h", label: "Last 24 hours", ms: 24 * HOUR },
  "7d": { value: "7d", label: "Last 7 days", ms: 7 * 24 * HOUR },
  "30d": { value: "30d", label: "Last 30 days", ms: 30 * 24 * HOUR },
};

export function resolvePreset(
  preset: RangePreset | RangePresetItem,
): RangePresetItem {
  return typeof preset === "string" ? BUILT_IN[preset] : preset;
}

export function presetRange(
  preset: RangePreset | RangePresetItem,
  now: Date,
): Required<IsoRange> {
  return {
    start: new Date(now.getTime() - resolvePreset(preset).ms).toISOString(),
    end: now.toISOString(),
  };
}

export function matchPreset(
  range: IsoRange,
  now: Date,
  presets: readonly (RangePreset | RangePresetItem)[] = Object.values(BUILT_IN),
): string | null {
  if (!range.start || !range.end) return null;
  const s = Date.parse(range.start);
  const e = Date.parse(range.end);
  if (Number.isNaN(s) || Number.isNaN(e)) return null;
  if (Math.abs(now.getTime() - e) > 5 * 60_000) return null;
  const span = e - s;
  for (const p of presets) {
    const item = resolvePreset(p);
    if (Math.abs(span - item.ms) <= 60_000) return item.value;
  }
  return null;
}

export function rangeError(range: IsoRange): string | null {
  if (!range.start || !range.end) return null;
  return Date.parse(range.start) > Date.parse(range.end)
    ? "Start must be before end"
    : null;
}
