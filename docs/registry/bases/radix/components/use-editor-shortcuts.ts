"use client";

import { useEffect, useRef } from "react";

const CHROME =
  "input,textarea,select,[contenteditable=''],[contenteditable='true']," +
  "[role=textbox],[role=combobox],[role=listbox],[role=option],[role=menu]," +
  "[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio],[role=dialog]," +
  "[role=alertdialog],[role=slider],[role=spinbutton],[role=tablist]";

type Closest = { closest(selector: string): unknown };
const hasClosest = (t: unknown): t is Closest =>
  typeof t === "object" && t !== null && "closest" in t;

export function isTextEntryTarget(target: EventTarget | null): boolean {
  return (
    hasClosest(target) &&
    !!target.closest(
      "input,textarea,select,[contenteditable=''],[contenteditable='true'],[role=textbox]",
    )
  );
}

export function isShortcutBlocked(
  target: EventTarget | null,
  scope?: Element | null,
): boolean {
  if (!hasClosest(target)) return false;
  const hit = target.closest(CHROME);
  if (!hit) return false;
  // The dialog a scoped workspace lives in is its frame, not chrome in the way.
  return !(scope && holds(hit, scope));
}

type Contains = { contains(other: unknown): boolean };
const holds = (outer: unknown, inner: unknown) =>
  typeof outer === "object" &&
  outer !== null &&
  "contains" in outer &&
  (outer as Contains).contains(inner);

export const OVERLAY =
  "[role=dialog][aria-modal=true],[role=alertdialog],[role=menu]";

export function blockedByOverlay(
  open: readonly Element[],
  scope: Element | null,
): boolean {
  return open.some((o) => !(scope && holds(o, scope)));
}

type KeyLike = Pick<
  KeyboardEvent,
  "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey"
> & { code?: string };

const ALIAS: Record<string, string> = {
  esc: "escape",
  del: "delete",
  return: "enter",
  space: " ",
  spacebar: " ",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  plus: "+",
};

export function comboId(combo: string): string {
  const parts = combo.split(/\+(?=.)/).map((p) => p.trim().toLowerCase());
  const key = parts.pop() ?? "";
  const mods = new Set(
    parts.map((m) => (m === "ctrl" || m === "cmd" || m === "meta" ? "mod" : m)),
  );
  const ordered = ["mod", "alt", "shift"].filter((m) => mods.has(m));
  return [...ordered, ALIAS[key] ?? key].join("+");
}

function modifierParts(e: KeyLike, withShift: boolean): string[] {
  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push("mod");
  if (e.altKey) parts.push("alt");
  if (withShift) parts.push("shift");
  return parts;
}

export function eventComboId(e: KeyLike): string {
  const key = e.key.toLowerCase();
  const printable = e.key.length === 1 && e.key !== " ";
  const parts = modifierParts(
    e,
    e.shiftKey && (!printable || /[a-z]/.test(key)),
  );
  parts.push(key);
  return parts.join("+");
}

export function eventComboIds(e: KeyLike): string[] {
  const ids = [eventComboId(e)];
  const fromCode = /^(?:Key([A-Z])|Digit([0-9]))$/.exec(e.code ?? "");
  if (fromCode && !/^[a-z0-9]$/i.test(e.key)) {
    const physical = (fromCode[1] ?? fromCode[2] ?? "").toLowerCase();
    const id = [...modifierParts(e, e.shiftKey), physical].join("+");
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

export type ShortcutMap = Record<
  string,
  (event: KeyboardEvent) => void | false
>;

export function findShortcut(map: ShortcutMap, e: KeyLike) {
  const ids = eventComboIds(e);
  for (const [combo, fn] of Object.entries(map))
    if (ids.includes(comboId(combo))) return fn;
  return undefined;
}

/** Binds window-level editor shortcuts keyed by combo id, e.g. "mod+z". */
export function useEditorShortcuts(
  map: ShortcutMap,
  {
    enabled = true,
    scope,
    pauseUnderOverlay = false,
  }: {
    enabled?: boolean;
    /** Limits keys to those from inside this element; returning null ignores every key. */
    scope?: () => Element | null;
    /** Ignore keys while a dialog or menu is open (one that holds `scope` aside). */
    pauseUnderOverlay?: boolean;
  } = {},
) {
  const scopeRef = useRef(scope);
  useEffect(() => {
    scopeRef.current = scope;
  });
  const latest = useRef(map);
  // Keep the newest map without writing a ref during render.
  useEffect(() => {
    latest.current = map;
  });
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      const getScope = scopeRef.current;
      const area = getScope ? getScope() : null;
      if (getScope && !(area && holds(area, e.target))) return;
      if (isShortcutBlocked(e.target, area)) return;
      if (
        pauseUnderOverlay &&
        blockedByOverlay([...document.querySelectorAll(OVERLAY)], area)
      )
        return;
      const fn = findShortcut(latest.current, e);
      if (!fn) return;
      if (fn(e) !== false) e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, pauseUnderOverlay]);
}
