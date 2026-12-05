import type { ReactNode } from "react";

import type { OutcomeCopy } from "@/registry/bases/radix/components/outcome-panel";

export type FlowPhase = "idle" | "pending" | "success" | "failure";

export type FlowState = { phase: FlowPhase; message: string | null };

export type FlowEvent =
  | { type: "submit" }
  /** `outcome`: show a result screen. Without it a success returns to idle (the caller closes). */
  | { type: "resolve"; outcome: boolean }
  | { type: "reject"; message: string; outcome: boolean }
  /** Back to the form from a failure, or clear a lingering inline message. */
  | { type: "dismiss" }
  | { type: "reset" };

export const INITIAL_FLOW: FlowState = { phase: "idle", message: null };

export function reduceFlow(state: FlowState, event: FlowEvent): FlowState {
  switch (event.type) {
    case "submit":
      return state.phase === "pending" || state.phase === "success"
        ? state
        : { phase: "pending", message: null };
    case "resolve":
      if (state.phase !== "pending") return state;
      return event.outcome ? { phase: "success", message: null } : INITIAL_FLOW;
    case "reject":
      if (state.phase !== "pending") return state;
      return {
        phase: event.outcome ? "failure" : "idle",
        message: event.message,
      };
    case "dismiss":
      if (state.phase === "pending" || state.phase === "success") return state;
      return INITIAL_FLOW;
    case "reset":
      return INITIAL_FLOW;
  }
}

export function showsOutcome(phase: FlowPhase): boolean {
  return phase === "success" || phase === "failure";
}

export function errorMessage(
  err: unknown,
  fallback = "Something went wrong.",
): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

export function createRunGate() {
  let token = 0;
  let busyToken: number | null = null;
  return {
    /** Starts a run, or returns null while the current one is still live. */
    start(): number | null {
      if (busyToken === token) return null;
      busyToken = token;
      return token;
    },
    isCurrent: (t: number) => t === token,
    /** Ends a run; ignored when the run is stale. */
    finish(t: number) {
      if (t === token) busyToken = null;
    },
    reset() {
      token += 1;
      busyToken = null;
    },
  };
}

/** What an action returns to set its success screen: a string message, or `{ title?, description? }`. */
export type OutcomeResult =
  | string
  | { title?: ReactNode; description?: ReactNode }
  // Callbacks returning Promise<void> must stay assignable.
  | void
  | undefined;

/** Title/description overrides shared by every action dialog. */
export type OutcomeOverrides = {
  /** Success screen title. Default "Done". */
  successTitle?: ReactNode;
  /** Success screen message. Default "<action label> completed.". */
  successDescription?: ReactNode;
};

export function resolveSuccess(
  success: OutcomeCopy | false | undefined,
  o: OutcomeOverrides & { label: string; result?: OutcomeResult },
): OutcomeCopy | null {
  if (success === false) return null;
  const r = o.result;
  const fromResult =
    typeof r === "string"
      ? { message: r }
      : r && typeof r === "object"
        ? { title: r.title, message: r.description }
        : {};
  const defined = <T extends object>(x: T) =>
    Object.fromEntries(
      Object.entries(x).filter(([, v]) => v !== undefined),
    ) as Partial<T>;
  return {
    title: "Done",
    message: `${o.label} completed.`,
    ...success,
    ...defined({ title: o.successTitle, message: o.successDescription }),
    ...defined(fromResult),
  };
}
