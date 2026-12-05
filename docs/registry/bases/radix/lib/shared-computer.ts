// Lives in this tab's sessionStorage, so a reload keeps the shared-computer choice.
const KEY = "ui.shared-computer";
const listeners = new Set<() => void>();
let memory = false;

function tab(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

export function isSharedComputer(): boolean {
  try {
    const saved = tab()?.getItem(KEY);
    return saved === null || saved === undefined ? memory : saved === "1";
  } catch {
    return memory;
  }
}

export function setSharedComputer(shared: boolean): void {
  memory = shared;
  try {
    tab()?.setItem(KEY, shared ? "1" : "0");
  } catch {
    // Storage blocked: the in-memory choice still holds for this page.
  }
  for (const listener of listeners) listener();
}

export function subscribeSharedComputer(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const kept = new Map<string, string>();

const NAMESPACE = "ui.device:";
function disk(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export const deviceStorage = {
  getItem(key: string): string | null {
    if (isSharedComputer()) return kept.get(key) ?? null;
    try {
      return disk()?.getItem(NAMESPACE + key) ?? null;
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    if (isSharedComputer()) {
      kept.set(key, value);
      return;
    }
    try {
      disk()?.setItem(NAMESPACE + key, value);
    } catch {
      // Full or blocked storage: the convenience is just not remembered.
    }
  },
  /** Removes from memory and the device, so nothing stays behind either way. */
  removeItem(key: string): void {
    kept.delete(key);
    try {
      disk()?.removeItem(NAMESPACE + key);
    } catch {
      // Nothing stored.
    }
  },
  /** Everything this viewer left, in memory and on the device (sign-out). */
  clear(): void {
    kept.clear();
    const store = disk();
    if (!store) return;
    try {
      const keys: string[] = [];
      for (let i = 0; i < store.length; i++) {
        const key = store.key(i);
        if (key?.startsWith(NAMESPACE)) keys.push(key);
      }
      for (const key of keys) store.removeItem(key);
    } catch {
      // Blocked storage holds nothing to remove.
    }
  },
};
