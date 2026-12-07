export type ActiveFilterItem = { key: string; label: string; value: string };

function normalize(value: unknown): unknown {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? undefined : trimmed;
  }
  if (Array.isArray(value)) {
    return value.length === 0 ? undefined : value.map(normalize);
  }
  return value;
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a instanceof Date && b instanceof Date)
    return a.getTime() === b.getTime();
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  if (keys.length !== Object.keys(right).length) return false;
  return keys.every((k) => k in right && deepEqual(left[k], right[k]));
}

/** Compares after trimming strings and treating empty arrays and `undefined` as the same. */
export function sameFilterValue(a: unknown, b: unknown): boolean {
  return deepEqual(normalize(a), normalize(b));
}

export function activeKeys<T extends Record<string, unknown>>(
  value: T,
  defaults: T,
  ignoreKeys: readonly (keyof T)[] = [],
  isActive?: (key: keyof T, value: T[keyof T]) => boolean,
): (keyof T)[] {
  const keys = new Set<keyof T>([
    ...(Object.keys(defaults) as (keyof T)[]),
    ...(Object.keys(value) as (keyof T)[]),
  ]);
  return [...keys].filter((key) => {
    if (ignoreKeys.includes(key)) return false;
    return isActive
      ? isActive(key, value[key])
      : !sameFilterValue(value[key], defaults[key]);
  });
}

export function countActive<T extends Record<string, unknown>>(
  value: T,
  defaults: T,
  ignoreKeys?: readonly (keyof T)[],
  isActive?: (key: keyof T, value: T[keyof T]) => boolean,
): number {
  return activeKeys(value, defaults, ignoreKeys, isActive).length;
}

export function isDirty<T>(draft: T, value: T): boolean {
  return !deepEqual(draft, value);
}

/** Resets every key to its default, except the ignored keys, which keep their current value. */
export function clearAll<T extends Record<string, unknown>>(
  defaults: T,
  current: T,
  ignoreKeys: readonly (keyof T)[] = [],
): T {
  const next = { ...defaults };
  for (const key of ignoreKeys) next[key] = current[key];
  return next;
}

export function mergeDraft<T extends Record<string, unknown>>(
  draft: T,
  patch: Partial<T>,
): T {
  return { ...draft, ...patch };
}

export function applyLabel(count?: number): string {
  if (count === undefined) return "Show results";
  return `Show ${new Intl.NumberFormat().format(count)} ${count === 1 ? "result" : "results"}`;
}

export function appliedMessage(active: number, resultCount?: number): string {
  const filters =
    active === 0
      ? "Filters cleared"
      : `${active} ${active === 1 ? "filter" : "filters"} applied`;
  if (resultCount === undefined) return filters;
  return `${filters}, ${new Intl.NumberFormat().format(resultCount)} ${resultCount === 1 ? "result" : "results"}`;
}

export function triggerLabel(label: string, active: number): string {
  return active > 0 ? `${label}, ${active} active` : label;
}

function formatValue(value: unknown): string {
  if (Array.isArray(value)) return value.map(formatValue).join(", ");
  if (value === true) return "Yes";
  if (value === false) return "No";
  if (value instanceof Date) return value.toLocaleDateString();
  return String(value);
}

export function activeSummary<T extends Record<string, unknown>>(
  value: T,
  defaults: T,
  labels: Partial<Record<keyof T, string>>,
  ignoreKeys?: readonly (keyof T)[],
  isActive?: (key: keyof T, value: T[keyof T]) => boolean,
): ActiveFilterItem[] {
  return activeKeys(value, defaults, ignoreKeys, isActive).flatMap((key) => {
    const label = labels[key];
    return label === undefined
      ? []
      : [{ key: String(key), label, value: formatValue(value[key]) }];
  });
}
