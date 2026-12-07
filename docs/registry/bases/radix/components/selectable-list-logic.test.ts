import { expect, test } from "vitest";

import {
  filterBySearch,
  itemToActivate,
} from "@/registry/bases/radix/components/selectable-list-logic";

const items = [
  { id: "a", name: "Alpha Draft" },
  { id: "b", name: "Beta Notes" },
];
const text = (t: { name: string }) => t.name;

test("filters case-insensitively and trims", () => {
  expect(filterBySearch(items, "  DRAFT ", text)).toEqual([items[0]]);
  expect(filterBySearch(items, "zzz", text)).toEqual([]);
});

test("blank query or no text fn keeps everything", () => {
  expect(filterBySearch(items, " ", text)).toBe(items);
  expect(filterBySearch(items, "alpha")).toBe(items);
});

test("activates the focused row only for navigation keys", () => {
  const id = (t: { id: string }) => t.id;
  expect(itemToActivate("ArrowDown", "b", "a", items, id)).toBe(items[1]);
  expect(itemToActivate("Enter", "b", "a", items, id)).toBeNull();
});

test("skips the already-active or unknown row", () => {
  const id = (t: { id: string }) => t.id;
  expect(itemToActivate("Home", "a", "a", items, id)).toBeNull();
  expect(itemToActivate("End", "zz", "a", items, id)).toBeNull();
  expect(itemToActivate("End", null, "a", items, id)).toBeNull();
});
