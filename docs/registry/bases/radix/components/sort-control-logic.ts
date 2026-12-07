export type SortDirection = "asc" | "desc";
export type SortKind = "text" | "number" | "date";

export type SortOption = {
  value: string;
  label: string;
  kind?: SortKind;
  /** Direction applied when this option is picked. */
  defaultDirection?: SortDirection;
  /** Hides the direction toggle, for options such as relevance. */
  hideDirection?: boolean;
  disabled?: boolean;
};

export type SortValue = { key: string; direction: SortDirection };

const LABELS: Record<SortKind, readonly [string, string]> = {
  text: ["A to Z", "Z to A"],
  number: ["Low to high", "High to low"],
  date: ["Oldest first", "Newest first"],
};

export function directionLabels(
  kind: SortKind = "text",
): readonly [asc: string, desc: string] {
  return LABELS[kind];
}

export function directionLabel(
  kind: SortKind | undefined,
  direction: SortDirection,
): string {
  return directionLabels(kind)[direction === "asc" ? 0 : 1];
}

export function toggleDirection(direction: SortDirection): SortDirection {
  return direction === "asc" ? "desc" : "asc";
}

export function findOption(
  options: readonly SortOption[],
  key: string,
): SortOption | undefined {
  return options.find((o) => o.value === key) ?? options[0];
}

export function changeKey(
  prev: SortValue,
  nextKey: string,
  options: readonly SortOption[],
): SortValue {
  const option = options.find((o) => o.value === nextKey);
  return {
    key: nextKey,
    direction: option?.defaultDirection ?? prev.direction,
  };
}

export function announce(
  value: SortValue,
  options: readonly SortOption[],
): string {
  const option = findOption(options, value.key);
  if (!option) return "";
  if (option.hideDirection) return `Sorted by ${option.label}`;
  return `Sorted by ${option.label}, ${directionLabel(option.kind, value.direction)}`;
}

export function toggleLabel(
  value: SortValue,
  options: readonly SortOption[],
): string {
  const option = findOption(options, value.key);
  const current = value.direction === "asc" ? "ascending" : "descending";
  const next = value.direction === "asc" ? "descending" : "ascending";
  const text = directionLabel(option?.kind, value.direction);
  return `Sort direction: ${current}, ${text}. Switch to ${next}.`;
}

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
});

type SortCell = string | number | Date | null | undefined;

function toNumber(value: SortCell, kind: SortKind): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n =
    kind === "date"
      ? value instanceof Date
        ? value.getTime()
        : new Date(value).getTime()
      : Number(value);
  return Number.isNaN(n) ? null : n;
}

/** Comparator for `Array.prototype.sort`; null and invalid values go last in both directions. */
export function compareBy(
  kind: SortKind,
  direction: SortDirection,
): (a: SortCell, b: SortCell) => number {
  const sign = direction === "asc" ? 1 : -1;
  return (a, b) => {
    if (kind === "text") {
      const left = a === null || a === undefined || a === "" ? null : String(a);
      const right =
        b === null || b === undefined || b === "" ? null : String(b);
      if (left === null || right === null) {
        return left === right ? 0 : left === null ? 1 : -1;
      }
      return collator.compare(left, right) * sign;
    }
    const left = toNumber(a, kind);
    const right = toNumber(b, kind);
    if (left === null || right === null) {
      return left === right ? 0 : left === null ? 1 : -1;
    }
    return (left - right) * sign;
  };
}

export function serializeSort(value: SortValue): string {
  return `${value.key}:${value.direction}`;
}

export function parseSort(
  input: string | null | undefined,
  fallback: SortValue,
  options?: readonly SortOption[],
): SortValue {
  if (!input) return fallback;
  const index = input.lastIndexOf(":");
  const key = index === -1 ? input : input.slice(0, index);
  const dir = index === -1 ? "" : input.slice(index + 1);
  if (!key) return fallback;
  if (options && !options.some((o) => o.value === key)) return fallback;
  if (dir === "asc" || dir === "desc") return { key, direction: dir };
  if (index === -1) {
    return { key, direction: fallback.direction };
  }
  return fallback;
}
