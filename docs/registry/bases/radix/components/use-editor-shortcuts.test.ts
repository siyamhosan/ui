import { describe, expect, test } from "vitest";

import {
  blockedByOverlay,
  comboId,
  eventComboId,
  findShortcut,
  isShortcutBlocked,
  isTextEntryTarget,
} from "@/registry/bases/radix/components/use-editor-shortcuts";

const el = (...tokens: string[]) =>
  ({
    closest: (sel: string) => (tokens.some((t) => sel.includes(t)) ? {} : null),
  }) as unknown as EventTarget;

test("blocks form fields, listboxes, menus and dialogs", () => {
  expect(isShortcutBlocked(el("input"))).toBe(true);
  expect(isShortcutBlocked(el("textarea"))).toBe(true);
  expect(isShortcutBlocked(el("[role=listbox]"))).toBe(true);
  expect(isShortcutBlocked(el("[role=menu]"))).toBe(true);
  expect(isShortcutBlocked(el("[role=dialog]"))).toBe(true);
  expect(isShortcutBlocked(el("[role=slider]"))).toBe(true);
});
test("allows the canvas and plain buttons, and non-elements", () => {
  expect(isShortcutBlocked(el())).toBe(false);
  expect(isShortcutBlocked(null)).toBe(false);
  expect(isShortcutBlocked({} as EventTarget)).toBe(false);
});
test("text entry is narrower than the chrome blocklist", () => {
  expect(isTextEntryTarget(el("input"))).toBe(true);
  expect(isTextEntryTarget(el("[role=dialog]"))).toBe(false);
});

const key = (
  k: string,
  mods: Partial<
    Record<"ctrlKey" | "metaKey" | "altKey" | "shiftKey", boolean>
  > = {},
) => ({
  key: k,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...mods,
});

test("combo ids normalise order, case and aliases", () => {
  expect(comboId("Mod+Shift+Z")).toBe("mod+shift+z");
  expect(comboId("shift+ctrl+z")).toBe("mod+shift+z");
  expect(comboId("Del")).toBe("delete");
  expect(comboId("Esc")).toBe("escape");
  expect(comboId("mod++")).toBe("mod++");
});
test("events match combos; ctrl and cmd are both mod", () => {
  expect(eventComboId(key("z", { ctrlKey: true }))).toBe("mod+z");
  expect(eventComboId(key("z", { metaKey: true }))).toBe("mod+z");
  expect(eventComboId(key("Z", { metaKey: true, shiftKey: true }))).toBe(
    "mod+shift+z",
  );
  expect(eventComboId(key("?", { shiftKey: true }))).toBe("?");
  expect(eventComboId(key("ArrowLeft", { shiftKey: true }))).toBe(
    "shift+arrowleft",
  );
});
test("findShortcut", () => {
  const undo = () => {};
  const map = { "mod+z": undo, delete: () => {} };
  expect(findShortcut(map, key("z", { ctrlKey: true }))).toBe(undo);
  expect(findShortcut(map, key("z"))).toBeUndefined();
  expect(findShortcut(map, key("Delete"))).toBe(map.delete);
});

test("a focused tool button inside a toolbar still gets Delete / Ctrl+Z", () => {
  // The button is a descendant of [role=toolbar]; only real text-entry and list/menu widgets block.
  expect(isShortcutBlocked(el("[role=toolbar]"))).toBe(false);
});

test("falls back to the physical key for macOS Option and Shift+digit", () => {
  const log: string[] = [];
  const map = {
    "alt+z": () => void log.push("alt+z"),
    "shift+1": () => void log.push("shift+1"),
    "mod+z": () => void log.push("undo"),
  };
  // Option+Z types "Ω" on a Mac keyboard.
  findShortcut(map, { ...key("Ω", { altKey: true }), code: "KeyZ" })?.(
    {} as KeyboardEvent,
  );
  // Shift+1 types "!".
  findShortcut(map, { ...key("!", { shiftKey: true }), code: "Digit1" })?.(
    {} as KeyboardEvent,
  );
  findShortcut(map, { ...key("z", { ctrlKey: true }), code: "KeyZ" })?.(
    {} as KeyboardEvent,
  );
  expect(log).toEqual(["alt+z", "shift+1", "undo"]);
});
test("a layout that types its own letter does not fall back", () => {
  const map = { q: () => {} };
  // AZERTY: the physical Q key (code KeyQ) types "a".
  expect(findShortcut(map, { ...key("a"), code: "KeyQ" })).toBeUndefined();
  expect(findShortcut(map, { ...key("q"), code: "KeyA" })).toBeDefined();
});
test("a plain event without code behaves as before", () => {
  expect(
    findShortcut({ "mod+z": () => {} }, key("z", { metaKey: true })),
  ).toBeDefined();
});

describe("scoped shortcuts (a workspace inside a dialog)", () => {
  type Node = { contains(n: unknown): boolean };
  const article: Node = { contains: (n) => n === article || n === button };
  const dialog: Node = {
    contains: (n) => n === dialog || article.contains(n),
  };
  const button = { closest: () => dialog };
  const field: Node & { closest(): unknown } = {
    contains: (n) => n === field,
    closest: () => field,
  };
  const menu: Node & { closest(): unknown } = {
    contains: (n) => n === menu,
    closest: () => menu,
  };

  test("the dialog that holds the scope does not block it", () => {
    expect(isShortcutBlocked(button as never, dialog as never)).toBe(false);
    expect(isShortcutBlocked(button as never, article as never)).toBe(false);
    expect(isShortcutBlocked(button as never)).toBe(true);
  });
  test("a field or a menu inside the scope still blocks", () => {
    expect(isShortcutBlocked(field as never, article as never)).toBe(true);
    expect(isShortcutBlocked(menu as never, article as never)).toBe(true);
  });
  test("an open overlay pauses page keys, unless it holds the scope", () => {
    expect(blockedByOverlay([], null)).toBe(false);
    expect(blockedByOverlay([dialog as never], null)).toBe(true);
    expect(blockedByOverlay([dialog as never], article as never)).toBe(false);
    expect(
      blockedByOverlay([dialog as never, menu as never], article as never),
    ).toBe(true);
  });
});
