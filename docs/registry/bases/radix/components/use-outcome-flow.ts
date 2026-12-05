"use client";

import { useCallback, useReducer, useRef } from "react";

import {
  createRunGate,
  errorMessage,
  INITIAL_FLOW,
  reduceFlow,
} from "@/registry/bases/radix/components/outcome-flow-logic";

const isHandledConflict = (err: unknown): boolean =>
  err instanceof Error && err.name === "ConflictHandledError";

/** Runs one async task at a time through idle, pending, then success or failure. */
export function useOutcomeFlow() {
  const [state, dispatch] = useReducer(reduceFlow, INITIAL_FLOW);
  const gate = useRef<ReturnType<typeof createRunGate>>(null);
  gate.current ??= createRunGate();

  const run = useCallback(
    async (
      task: (isCurrent: () => boolean) => void | Promise<void>,
      outcome = false,
    ): Promise<boolean> => {
      const g = gate.current as ReturnType<typeof createRunGate>;
      const token = g.start();
      if (token === null) return false;
      const isCurrent = () => g.isCurrent(token);
      dispatch({ type: "submit" });
      try {
        await task(isCurrent);
        if (isCurrent()) dispatch({ type: "resolve", outcome });
        return true;
      } catch (error) {
        if (isCurrent()) {
          // The shared "changed by someone else" prompt already told the user.
          // Back to the question; nothing was saved.
          if (isHandledConflict(error)) dispatch({ type: "reset" });
          else
            dispatch({ type: "reject", message: errorMessage(error), outcome });
        }
        return false;
      } finally {
        g.finish(token);
      }
    },
    [],
  );
  const dismiss = useCallback(() => dispatch({ type: "dismiss" }), []);
  const reset = useCallback(() => {
    gate.current?.reset();
    dispatch({ type: "reset" });
  }, []);

  return { state, run, dismiss, reset };
}
