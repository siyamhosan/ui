export type ScopeOption = {
  value: string;
  label: string;
  count?: number;
  disabled?: boolean;
};

export const ALL_SCOPES = "";

export function presentationFor(
  optionCount: number,
  mode: "auto" | "segmented" | "select",
  maxSegments = 4,
): "segmented" | "select" {
  if (mode !== "auto") return mode;
  return optionCount <= maxSegments ? "segmented" : "select";
}

export function normalizeScope(
  value: string,
  options: readonly ScopeOption[],
  allowAll: boolean,
): string {
  if (value === ALL_SCOPES) {
    return allowAll ? ALL_SCOPES : (options[0]?.value ?? ALL_SCOPES);
  }
  return options.some((o) => o.value === value)
    ? value
    : allowAll
      ? ALL_SCOPES
      : (options[0]?.value ?? ALL_SCOPES);
}

// Nothing is reported while loading, so a valid stored scope is never cleared.
export function scopeCorrection(
  value: string,
  options: readonly ScopeOption[],
  allowAll: boolean,
): string | null {
  if (options.length === 0) return null;
  const next = normalizeScope(value, options, allowAll);
  return next === value ? null : next;
}
