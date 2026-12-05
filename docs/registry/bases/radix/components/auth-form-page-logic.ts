import { clampPercent } from "@/registry/bases/radix/components/progress-bar-logic";

export type AuthStep = { index: number; total: number; label: string };

export function stepText(step: AuthStep): string {
  return `Step ${step.index} of ${step.total}: ${step.label}`;
}

export function stepPercent(step: AuthStep): number {
  if (step.total <= 0) return 0;
  return clampPercent((step.index / step.total) * 100);
}

export function shouldRestoreFocus(state: {
  wasPending: boolean;
  pending: boolean;
  activeIsBody: boolean;
  hasLast: boolean;
}): boolean {
  return (
    state.wasPending && !state.pending && state.activeIsBody && state.hasLast
  );
}
