export type LookupKind = {
  value: string;
  label: string;
  placeholder?: string;
  normalize?(query: string): string;
  validate?(query: string): string | null;
};

export type LookupPhase =
  | "idle"
  | "hint"
  | "loading"
  | "results"
  | "empty"
  | "error"
  | "selected";

export function createLatestGuard() {
  let latest = 0;
  return {
    next: () => ++latest,
    isCurrent: (token: number) => token === latest,
    cancel: () => {
      latest += 1;
    },
  };
}

export const normalizers = {
  email: (q: string) => q.toLowerCase(),
  phone: (q: string) => q.replace(/[\s\-().]/g, ""),
} as const;

export function normalizeQuery(
  kind: Pick<LookupKind, "normalize"> | undefined,
  query: string,
): string {
  const trimmed = query.trim();
  return kind?.normalize ? kind.normalize(trimmed) : trimmed;
}

export function shouldSearch(
  query: string,
  minChars: number,
  kind?: Pick<LookupKind, "validate">,
): { run: boolean; hint?: string; invalid?: boolean } {
  const q = query.trim();
  if (q.length < minChars)
    return { run: false, hint: `Type ${minChars} or more characters` };
  const problem = kind?.validate?.(q);
  if (problem) return { run: false, hint: problem, invalid: true };
  return { run: true };
}

export function statusMessage(state: {
  phase: LookupPhase;
  count?: number;
  query?: string;
  kindLabel?: string;
  hint?: string;
  selectedName?: string;
}): string {
  switch (state.phase) {
    case "idle":
      return "";
    case "hint":
      return state.hint ?? "";
    case "loading":
      return "Searching";
    case "results":
      return `${state.count ?? 0} ${state.count === 1 ? "result" : "results"}`;
    case "empty":
      return state.kindLabel
        ? `No match for "${state.query}" in ${state.kindLabel.toLowerCase()}`
        : `No match for "${state.query}"`;
    case "error":
      return "Search failed";
    case "selected":
      return `Selected ${state.selectedName ?? ""}`.trim();
  }
}

export function nextActive(
  index: number,
  count: number,
  key: "ArrowDown" | "ArrowUp" | "Home" | "End",
): number {
  if (count <= 0) return -1;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key === "ArrowDown") return index >= count - 1 ? 0 : index + 1;
  return index <= 0 ? count - 1 : index - 1;
}
