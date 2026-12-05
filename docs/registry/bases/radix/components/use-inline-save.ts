"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useOutcomeFlow } from "@/registry/bases/radix/components/use-outcome-flow";

const SAVED_MS = 3000;

/** Save state for an editor that stays on the page; runs one save at a time. */
export function useInlineSave(save: () => void | Promise<void>) {
  const flow = useOutcomeFlow();
  const [saved, setSaved] = useState(false);
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  const { run, dismiss } = flow;

  const submit = useCallback(async () => {
    setSaved(false);
    const ok = await run(async () => {
      await saveRef.current();
    });
    if (ok) setSaved(true);
    return ok;
  }, [run]);

  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), SAVED_MS);
    return () => clearTimeout(t);
  }, [saved]);

  return {
    saving: flow.state.phase === "pending",
    error: flow.state.message,
    saved,
    submit,
    clearSaved: useCallback(() => setSaved(false), []),
    clearError: dismiss,
  };
}
