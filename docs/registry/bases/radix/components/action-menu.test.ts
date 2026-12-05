import { expect, test } from "vitest";

import {
  type MenuAction,
  nonEmptyGroups,
  splitDestructive,
} from "@/registry/bases/radix/components/action-menu-logic";

const a = (id: string, destructive?: boolean): MenuAction => ({
  id,
  label: id,
  destructive,
  onSelect: () => {},
});

test("drops empty groups", () => {
  expect(nonEmptyGroups([[], [1], [], [2, 3]])).toEqual([[1], [2, 3]]);
});

test("splits destructive actions into a last group", () => {
  const out = splitDestructive([a("x"), a("del", true), a("y")]);
  expect(out.map((g) => g.map((i) => i.id))).toEqual([["x", "y"], ["del"]]);
});

test("only destructive yields a single group", () => {
  expect(splitDestructive([a("del", true)]).length).toBe(1);
  expect(splitDestructive([])).toEqual([]);
});

import {
  actionKind,
  chunkRadios,
  isExternalHref,
  pruneActions,
  visibleGroups,
} from "@/registry/bases/radix/components/action-menu-logic";

test("href beats onSelect; a disabled link is a plain item", () => {
  const both = { ...a("x"), href: "/x" };
  expect(actionKind(both)).toBe("link");
  expect(actionKind({ ...both, disabledReason: "no" })).toBe("item");
  expect(actionKind({ ...both, children: [a("c")] })).toBe("submenu");
  expect(actionKind({ ...a("r"), choice: "radio" })).toBe("radio");
});

test("external hrefs", () => {
  expect(isExternalHref("https://a.b")).toBe(true);
  expect(isExternalHref("mailto:a@b.c")).toBe(true);
  expect(isExternalHref("/teams/1")).toBe(false);
});

test("empty submenus and groups with only empty submenus are dropped", () => {
  const empty = { ...a("sub"), children: [] };
  const full = { ...a("sub2"), children: [a("c")] };
  expect(pruneActions([empty, full]).map((x) => x.id)).toEqual(["sub2"]);
  const groups = visibleGroups([
    [empty],
    { label: "More", items: [full] },
    [a("z")],
  ]);
  expect(groups.map((g) => g.label ?? "-")).toEqual(["More", "-"]);
});

test("consecutive radios form one group", () => {
  const r = (id: string) => ({ ...a(id), choice: "radio" as const });
  const out = chunkRadios([a("x"), r("1"), r("2"), a("y"), r("3")]);
  expect(out.length).toBe(4);
  expect("radios" in out[1]! && out[1].radios.length).toBe(2);
});
