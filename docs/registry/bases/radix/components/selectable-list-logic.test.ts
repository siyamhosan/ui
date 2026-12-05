import { expect, test } from "vitest";

import {
  filterBySearch,
  itemToActivate,
} from "@/registry/bases/radix/components/selectable-list-logic";

const teams = [
  { id: "a", name: "Alpha Wolves" },
  { id: "b", name: "Beta Squad" },
];
const text = (t: { name: string }) => t.name;

test("filters case-insensitively and trims", () => {
  expect(filterBySearch(teams, "  WOLVE ", text)).toEqual([teams[0]]);
  expect(filterBySearch(teams, "zzz", text)).toEqual([]);
});

test("blank query or no text fn keeps everything", () => {
  expect(filterBySearch(teams, " ", text)).toBe(teams);
  expect(filterBySearch(teams, "alpha")).toBe(teams);
});

test("activates the focused row only for navigation keys", () => {
  const id = (t: { id: string }) => t.id;
  expect(itemToActivate("ArrowDown", "b", "a", teams, id)).toBe(teams[1]);
  expect(itemToActivate("Enter", "b", "a", teams, id)).toBeNull();
});

test("skips the already-active or unknown row", () => {
  const id = (t: { id: string }) => t.id;
  expect(itemToActivate("Home", "a", "a", teams, id)).toBeNull();
  expect(itemToActivate("End", "zz", "a", teams, id)).toBeNull();
  expect(itemToActivate("End", null, "a", teams, id)).toBeNull();
});
