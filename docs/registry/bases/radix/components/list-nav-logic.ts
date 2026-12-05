export type NavStep = number | "first" | "last";
export type NavSteps = Readonly<Record<string, NavStep>>;

export const SIDE_ARROWS: NavSteps = { ArrowRight: 1, ArrowLeft: -1 };

export const UP_DOWN_ARROWS: NavSteps = { ArrowDown: 1, ArrowUp: -1 };

export const ROW_KEYS: NavSteps = {
  ArrowDown: 1,
  j: 1,
  ArrowUp: -1,
  k: -1,
  Home: "first",
  End: "last",
};

export const PREV_NEXT_KEYS: NavSteps = {
  ArrowRight: 1,
  "]": 1,
  ArrowLeft: -1,
  "[": -1,
};

export function arrowTarget(
  ids: readonly string[],
  activeId: string | null,
  key: string,
  steps: NavSteps = SIDE_ARROWS,
): string | null {
  const step = steps[key];
  if (step === undefined || ids.length === 0) return null;
  if (step === "first") return ids[0] ?? null;
  if (step === "last") return ids[ids.length - 1] ?? null;
  const at = activeId ? ids.indexOf(activeId) : -1;
  if (at < 0) return ids[0] ?? null;
  return ids[at + step] ?? null;
}

const SHOWN: Record<string, string> = {
  ArrowDown: "↓",
  ArrowUp: "↑",
  ArrowLeft: "←",
  ArrowRight: "→",
};

export function stepKeys(steps: NavSteps, step: NavStep): string[] {
  return Object.entries(steps)
    .filter(([, s]) => s === step)
    .map(([key]) => SHOWN[key] ?? (key.length === 1 ? key.toUpperCase() : key));
}

export function bindSteps<F>(steps: NavSteps, handler: F): Record<string, F> {
  return Object.fromEntries(Object.keys(steps).map((key) => [key, handler]));
}
