import type { ReactNode } from "react";

export type CloseAction = "ignore" | "confirm" | "close";

export function closeAction(state: {
  inFlight: boolean;
  loading?: boolean;
  dirty?: boolean;
}): CloseAction {
  if (state.inFlight || state.loading) return "ignore";
  return state.dirty ? "confirm" : "close";
}

export { errorMessage } from "@/registry/bases/radix/components/outcome-flow-logic";

export function pickMessage(
  failure: string | null,
  external?: string | null,
): string | null {
  return failure ?? external ?? null;
}

export function isSubmitShortcut(e: {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
}): boolean {
  return e.key === "Enter" && (e.metaKey || e.ctrlKey);
}

export function resolveDetails<R>(
  details: ReactNode | ((result: R) => ReactNode),
  result: R | undefined,
): ReactNode {
  // The overlay renders this before any submit: a function waits for a result.
  if (typeof details !== "function") return details;
  return result === undefined ? null : details(result);
}

// The secondary action ignores the primary's submitDisabled, since drafts save with required fields empty.
export function isSecondaryDisabled(
  secondary: { disabled?: boolean },
  busy: boolean,
): boolean {
  return Boolean(secondary.disabled) || busy;
}

export function startBlocked(
  which: "primary" | "secondary",
  submitDisabled: boolean | undefined,
): boolean {
  return which === "primary" && Boolean(submitDisabled);
}
