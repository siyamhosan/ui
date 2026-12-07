import { advanceFurthest } from "@/registry/bases/radix/components/wizard-logic";

type StepLike = {
  id: string;
  validate?(): string | null | undefined | Promise<string | null | undefined>;
};

export type ResolvedStep = { id: string | null; redirected: boolean };

export function resolveStep(
  steps: readonly StepLike[],
  requested: string | null | undefined,
  furthest: number,
): ResolvedStep {
  const first = steps[0]?.id ?? null;
  if (!requested) return { id: first, redirected: first !== null };
  const index = steps.findIndex((s) => s.id === requested);
  if (index < 0 || index > furthest) return { id: first, redirected: true };
  return { id: requested, redirected: false };
}

export function reachedIndex(
  furthest: number | undefined,
  reached: number,
  count: number,
): number {
  const raw = Math.max(furthest ?? 0, reached);
  return Math.max(0, Math.min(Number.isFinite(raw) ? raw : 0, count - 1));
}

export type NextAction<T extends StepLike> =
  | { kind: "next"; step: T }
  | { kind: "finish" };

export function nextAction<T extends StepLike>(
  steps: readonly T[],
  current: string,
): NextAction<T> {
  const index = steps.findIndex((s) => s.id === current);
  const next = index >= 0 ? steps[index + 1] : undefined;
  return next ? { kind: "next", step: next } : { kind: "finish" };
}

export function backTarget<T extends StepLike>(
  steps: readonly T[],
  current: string,
): T | null {
  const index = steps.findIndex((s) => s.id === current);
  return index > 0 ? (steps[index - 1] ?? null) : null;
}

export type AdvanceResult =
  | { ok: true; furthest: number }
  | { ok: false; problem: string };

export async function attemptAdvance(
  steps: readonly StepLike[],
  current: string,
  furthest: number,
): Promise<AdvanceResult> {
  const index = steps.findIndex((s) => s.id === current);
  let problem: string | null | undefined;
  try {
    problem = await steps[index]?.validate?.();
  } catch (error) {
    problem =
      error instanceof Error && error.message
        ? error.message
        : "This step could not be checked.";
  }
  if (problem) return { ok: false, problem };
  return {
    ok: true,
    furthest: advanceFurthest(furthest, Math.max(index, 0), steps.length),
  };
}

export function footerLabels<T extends StepLike>(
  steps: readonly T[],
  current: string,
  nextLabel?: (next: T) => string,
  finishLabel = "Finish",
): { back: string; next: string } {
  const action = nextAction(steps, current);
  if (action.kind === "finish") return { back: "Back", next: finishLabel };
  return { back: "Back", next: nextLabel?.(action.step) || "Continue" };
}

export function stepDocumentTitle(
  index: number,
  total: number,
  label: string,
  page?: string,
): string {
  const head = `Step ${index + 1} of ${total}: ${label}`;
  return page ? `${head} - ${page}` : head;
}

export function stepAnnouncement(
  index: number,
  total: number,
  label: string,
): string {
  return `Step ${index + 1} of ${total}: ${label}`;
}

export function asideVisible(
  steps: readonly StepLike[],
  current: string,
  fromStep: string | undefined,
): boolean {
  if (!fromStep) return true;
  const from = steps.findIndex((s) => s.id === fromStep);
  const at = steps.findIndex((s) => s.id === current);
  return from >= 0 && at >= from;
}

export type ResumeData<T> = {
  answers: Record<string, T>;
  furthest: number;
};

export function mergeResume<T>(
  saved: ResumeData<T>,
  steps: readonly StepLike[],
): ResumeData<T> {
  const ids = new Set(steps.map((s) => s.id));
  const answers: Record<string, T> = {};
  for (const [id, value] of Object.entries(saved.answers)) {
    if (ids.has(id)) answers[id] = value;
  }
  const furthest = Number.isFinite(saved.furthest)
    ? Math.min(Math.max(0, Math.floor(saved.furthest)), steps.length - 1)
    : 0;
  return { answers, furthest: Math.max(0, furthest) };
}
