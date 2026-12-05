"use client";

import { useCallback, useReducer } from "react";

export const HISTORY_LIMIT = 50;

export type HistoryState<T> = {
  past: T[];
  present: T;
  future: T[];
  /** Value before an uncommitted gesture; boxed so `undefined` and `null` stay distinct from none. */
  pending: { before: T } | null;
};

export type HistoryAction<T> =
  | { type: "set"; value: T; commit: boolean; limit: number }
  | { type: "commit"; limit: number }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "reset"; value: T };

export function initHistory<T>(value: T): HistoryState<T> {
  return { past: [], present: value, future: [], pending: null };
}

function push<T>(past: T[], entry: T, limit: number): T[] {
  const next = [...past, entry];
  return next.length > limit ? next.slice(next.length - limit) : next;
}

export function reduceHistory<T>(
  s: HistoryState<T>,
  a: HistoryAction<T>,
): HistoryState<T> {
  switch (a.type) {
    case "set": {
      if (Object.is(a.value, s.present) && !s.pending) return s;
      const before = s.pending ?? { before: s.present };
      if (!a.commit) return { ...s, present: a.value, pending: before };
      return {
        past: push(s.past, before.before, a.limit),
        present: a.value,
        future: [],
        pending: null,
      };
    }
    case "commit": {
      if (!s.pending) return s;
      if (Object.is(s.pending.before, s.present))
        return { ...s, pending: null };
      return {
        past: push(s.past, s.pending.before, a.limit),
        present: s.present,
        future: [],
        pending: null,
      };
    }
    case "undo": {
      // Undo during a gesture cancels it instead of stepping back further.
      if (s.pending) return { ...s, present: s.pending.before, pending: null };
      const prev = s.past[s.past.length - 1];
      if (s.past.length === 0) return s;
      return {
        past: s.past.slice(0, -1),
        present: prev as T,
        future: [s.present, ...s.future],
        pending: null,
      };
    }
    case "redo": {
      if (s.future.length === 0 || s.pending) return s;
      return {
        past: [...s.past, s.present],
        present: s.future[0] as T,
        future: s.future.slice(1),
        pending: null,
      };
    }
    case "reset":
      return initHistory(a.value);
  }
}

/** Undo and redo for an editor document; `set(next, { commit: false })` updates without recording a step. */
export function useUndoHistory<T>(
  initial: T,
  { limit = HISTORY_LIMIT }: { limit?: number } = {},
) {
  const [state, dispatch] = useReducer(
    reduceHistory as (
      s: HistoryState<T>,
      a: HistoryAction<T>,
    ) => HistoryState<T>,
    initial,
    initHistory,
  );
  const set = useCallback(
    (value: T, o?: { commit?: boolean }) =>
      dispatch({ type: "set", value, commit: o?.commit ?? true, limit }),
    [limit],
  );
  const commit = useCallback(
    () => dispatch({ type: "commit", limit }),
    [limit],
  );
  const undo = useCallback(() => dispatch({ type: "undo" }), []);
  const redo = useCallback(() => dispatch({ type: "redo" }), []);
  const reset = useCallback(
    (value: T) => dispatch({ type: "reset", value }),
    [],
  );
  return {
    value: state.present,
    set,
    commit,
    undo,
    redo,
    reset,
    canUndo: state.pending !== null || state.past.length > 0,
    canRedo: state.pending === null && state.future.length > 0,
    /** A gesture is in progress (set without commit). */
    gesturing: state.pending !== null,
  };
}
