"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const PREFIX = "draft:";

export const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type StoredDraft<T> = {
  revision: string | number;
  savedAt: number;
  value: T;
};

export type ReadResult<T> =
  | { kind: "none" }
  /** A draft exists but is older than the TTL; the caller should remove it. */
  | { kind: "expired" }
  /** A draft exists but was made against another revision of the document. */
  | { kind: "stale"; savedAt: number }
  | { kind: "ok"; value: T; savedAt: number };

export const draftStorageKey = (key: string) => `${PREFIX}${key}`;

export function serializeDraft<T>(
  value: T,
  revision: string | number,
  savedAt: number,
): string {
  return JSON.stringify({ revision, savedAt, value } satisfies StoredDraft<T>);
}

export function readDraft<T>(
  raw: string | null,
  revision: string | number,
  {
    now = Date.now(),
    ttlMs = DRAFT_TTL_MS,
  }: { now?: number; ttlMs?: number } = {},
): ReadResult<T> {
  if (!raw) return { kind: "none" };
  try {
    const d = JSON.parse(raw) as Partial<StoredDraft<T>>;
    if (
      !d ||
      typeof d !== "object" ||
      !("value" in d) ||
      typeof d.savedAt !== "number"
    )
      return { kind: "none" };
    // A saved time in the future (clock change) is treated as expired too.
    if (now - d.savedAt > ttlMs || d.savedAt > now + 60_000)
      return { kind: "expired" };
    if (d.revision !== revision) return { kind: "stale", savedAt: d.savedAt };
    return { kind: "ok", value: d.value as T, savedAt: d.savedAt };
  } catch {
    return { kind: "none" };
  }
}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function clearAllDrafts(store: Storage | null = storage()): number {
  if (!store) return 0;
  try {
    const keys: string[] = [];
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (k?.startsWith(PREFIX)) keys.push(k);
    }
    for (const k of keys) store.removeItem(k);
    return keys.length;
  } catch {
    return 0;
  }
}

/** Autosaves an editor's unsaved value to localStorage so a reload does not lose it. */
export function useLocalDraft<T>({
  key,
  revision,
  dirty,
  value,
  delayMs = 800,
  ttlMs = DRAFT_TTL_MS,
}: {
  key: string;
  revision: string | number;
  dirty: boolean;
  value: T;
  delayMs?: number;
  /** Drafts older than this are discarded on read. */
  ttlMs?: number;
}) {
  const [found, setFound] = useState<
    Exclude<ReadResult<T>, { kind: "expired" }>
  >({
    kind: "none",
  });
  const [checked, setChecked] = useState(false);
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  });
  // Re-arm the debounce only when the content changes, not when a parent re-renders with a
  // fresh object of the same content (which would restart the timer forever).
  const snapshot = JSON.stringify(value);

  // Look for an existing draft whenever the document identity changes.
  useEffect(() => {
    const raw = storage()?.getItem(draftStorageKey(key)) ?? null;
    const read = readDraft<T>(raw, revision, { ttlMs });
    if (read.kind === "expired") {
      try {
        storage()?.removeItem(draftStorageKey(key));
      } catch {
        // Storage can be blocked, in which case there is no stored draft to remove.
      }
      setFound({ kind: "none" });
    } else setFound(read);
    setChecked(true);
  }, [key, revision, ttlMs]);

  const remove = useCallback(() => {
    try {
      storage()?.removeItem(draftStorageKey(key));
    } catch {
      // Storage can be blocked, in which case there is no stored draft to remove.
    }
  }, [key]);

  // Write while dirty (debounced), remove once clean. Waits for the initial
  // read so a fresh mount cannot overwrite the draft it is about to offer.
  // biome-ignore lint/correctness/useExhaustiveDependencies: value is read from the ref; edits re-run via `snapshot`
  useEffect(() => {
    if (!checked) return;
    if (!dirty) {
      if (found.kind === "none") remove();
      return;
    }
    const t = setTimeout(() => {
      try {
        storage()?.setItem(
          draftStorageKey(key),
          serializeDraft(latest.current, revision, Date.now()),
        );
      } catch {
        // Storage can be full or blocked; the draft is then simply not kept.
      }
    }, delayMs);
    return () => clearTimeout(t);
  }, [checked, dirty, snapshot, key, revision, delayMs, remove, found.kind]);

  const discard = useCallback(() => {
    remove();
    setFound({ kind: "none" });
  }, [remove]);

  return {
    /** The saved value from an earlier session, if it matches `revision`. */
    restorable: found.kind === "ok" ? found.value : null,
    savedAt: found.kind === "none" ? null : found.savedAt,
    /** A draft exists but the document has changed since. Offer discard only. */
    stale: found.kind === "stale",
    /** Returns the saved value and clears the offer; the caller applies it. */
    restore: (): T | null => {
      if (found.kind !== "ok") return null;
      setFound({ kind: "none" });
      return found.value;
    },
    discard,
    /** Remove the stored draft (call after a successful save). */
    clear: discard,
  };
}
