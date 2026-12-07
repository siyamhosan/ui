"use client";

import { useCallback, useEffect, useReducer } from "react";

import {
  changedKeys,
  type DraftAction,
  type DraftState,
  initDraft,
  isDirty,
  reduceDraft,
} from "@/registry/bases/radix/components/draft-logic";

/** Draft that follows a changing server value until edited, then reports a `conflict`; pass a stable `server`. */
export function useBaselineDraft<T extends object>(server: T) {
  const [state, dispatch] = useReducer(
    reduceDraft as (s: DraftState<T>, a: DraftAction<T>) => DraftState<T>,
    server,
    initDraft,
  );

  useEffect(() => {
    dispatch({ type: "server", server });
  }, [server]);

  const setDraft = useCallback(
    (draft: T) => dispatch({ type: "edit", draft }),
    [],
  );
  const markSaved = useCallback(
    (value: T) => dispatch({ type: "saved", value }),
    [],
  );

  return {
    draft: state.draft,
    baseline: state.baseline,
    setDraft,
    dirty: isDirty(state),
    /** Names of the top-level fields that differ from the baseline. */
    changed: changedKeys(state),
    /** Newer server value that arrived while the draft was dirty. */
    conflict: state.conflict,
    keepMine: useCallback(() => dispatch({ type: "keepMine" }), []),
    acceptServer: useCallback(() => dispatch({ type: "acceptServer" }), []),
    discard: useCallback(() => dispatch({ type: "discard" }), []),
    /** Call after a successful save with the value the server now holds. */
    markSaved,
  };
}
