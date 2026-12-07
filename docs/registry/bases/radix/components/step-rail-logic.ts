import {
  advanceFurthest,
  canJumpTo,
} from "@/registry/bases/radix/components/wizard-logic";

export type StepRailState = "todo" | "current" | "done" | "error" | "locked";

export function deriveStepStates(
  count: number,
  current: number,
  furthest: number,
  errorIndexes: readonly number[] = [],
): StepRailState[] {
  return Array.from({ length: count }, (_, i): StepRailState => {
    if (i === current) return "current";
    if (errorIndexes.includes(i)) return "error";
    if (!canJumpTo(i, furthest, count)) return "locked";
    return i < current || i <= furthest ? "done" : "todo";
  });
}

export { advanceFurthest };

export function isStepSelectable(state: StepRailState) {
  return state !== "locked" && state !== "current";
}

export function stepCaption(index: number, total: number, label: string) {
  return `Step ${index + 1} of ${total}: ${label}`;
}

export function stepProgress(states: readonly StepRailState[]) {
  if (states.length === 0) return 0;
  const done = states.filter((s) => s === "done").length;
  return Math.round((done / states.length) * 100);
}

const REACHED: readonly StepRailState[] = ["current", "done", "error"];

export function connectorFilled(a: StepRailState, b: StepRailState) {
  return REACHED.includes(a) && REACHED.includes(b);
}
