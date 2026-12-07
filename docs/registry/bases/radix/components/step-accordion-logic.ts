export type AccordionStepInput = { id: string; locked?: boolean };

export type AccordionMode = "sequential" | "free";

export type AccordionStepState = "current" | "done" | "todo" | "locked";

export function resumeIndex(
  steps: readonly { id: string }[],
  completed: readonly string[],
): number {
  const i = steps.findIndex((s) => !completed.includes(s.id));
  return i < 0 ? Math.max(0, steps.length - 1) : i;
}

export function resumeId(
  steps: readonly { id: string }[],
  completed: readonly string[],
): string | undefined {
  return steps[resumeIndex(steps, completed)]?.id;
}

export function canOpenStep(
  steps: readonly AccordionStepInput[],
  index: number,
  completed: readonly string[],
  mode: AccordionMode,
): boolean {
  const step = steps[index];
  if (!step || step.locked) return false;
  if (mode === "free") return true;
  return steps.slice(0, index).every((s) => completed.includes(s.id));
}

export function stepStates(
  steps: readonly AccordionStepInput[],
  current: string,
  completed: readonly string[],
  mode: AccordionMode,
): AccordionStepState[] {
  return steps.map((s, i) => {
    if (s.id === current) return "current";
    if (!canOpenStep(steps, i, completed, mode)) return "locked";
    return completed.includes(s.id) ? "done" : "todo";
  });
}

export function neighbourId(
  steps: readonly { id: string }[],
  current: string,
  delta: 1 | -1,
): string | undefined {
  const i = steps.findIndex((s) => s.id === current);
  return i < 0 ? undefined : steps[i + delta]?.id;
}

export function nextOpenId(
  steps: readonly AccordionStepInput[],
  current: string,
  delta: 1 | -1,
): string | undefined {
  let i = steps.findIndex((s) => s.id === current);
  if (i < 0) return undefined;
  for (i += delta; i >= 0 && i < steps.length; i += delta) {
    if (!steps[i]?.locked) return steps[i]?.id;
  }
  return undefined;
}

// Panels are region landmarks only while there are few of them, per the ARIA APG.
export function panelRole(stepCount: number): "region" | undefined {
  return stepCount <= 6 ? "region" : undefined;
}
