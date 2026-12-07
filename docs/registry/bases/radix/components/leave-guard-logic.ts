export type KeyLike = {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
};

export function isSaveShortcut(e: KeyLike): boolean {
  return (
    e.key.toLowerCase() === "s" &&
    (e.ctrlKey || e.metaKey) &&
    !e.altKey &&
    !e.shiftKey
  );
}

export function leaveDecision(dirty: boolean): "proceed" | "ask" {
  return dirty ? "ask" : "proceed";
}

type UnloadEvent = { preventDefault(): void; returnValue?: unknown };

export function beforeUnloadHandler(dirty: boolean) {
  return (e: UnloadEvent) => {
    if (!dirty) return;
    e.preventDefault();
    e.returnValue = "";
  };
}

export function dirtySummary(count?: number): string {
  if (count === undefined || count <= 0) return "Unsaved changes";
  return `${count} unsaved ${count === 1 ? "change" : "changes"}`;
}

type ClickLike = {
  defaultPrevented: boolean;
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
};

type AnchorLike = {
  /** Resolved absolute URL (`anchor.href`). */
  href: string;
  target?: string | null;
  hasDownload?: boolean;
};

export function shouldInterceptLink(
  click: ClickLike,
  anchor: AnchorLike,
  current: { href: string },
): boolean {
  if (click.defaultPrevented || click.button !== 0) return false;
  if (click.metaKey || click.ctrlKey || click.shiftKey || click.altKey)
    return false;
  if (anchor.hasDownload) return false;
  if (anchor.target && anchor.target !== "_self") return false;
  let to: URL;
  let here: URL;
  try {
    to = new URL(anchor.href);
    here = new URL(current.href);
  } catch {
    return false;
  }
  if (to.protocol !== "http:" && to.protocol !== "https:") return false;
  if (to.origin !== here.origin) return false;
  return to.pathname + to.search !== here.pathname + here.search;
}

export const ALLOW_ONCE_TTL_MS = 2000;

export function allowOnceActive(
  armedAt: number | null,
  now: number,
  ttlMs = ALLOW_ONCE_TTL_MS,
): boolean {
  return armedAt !== null && now - armedAt <= ttlMs;
}
