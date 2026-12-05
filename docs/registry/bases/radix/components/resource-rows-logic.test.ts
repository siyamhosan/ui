import { describe, expect, test } from "vitest";

import {
  holdItems,
  nextHeld,
  nextSort,
  resolveLoad,
  sameItems,
} from "@/registry/bases/radix/components/resource-rows-logic";

describe("nextSort", () => {
  test("new key sorts ascending", () => {
    expect(nextSort({ value: "name", order: "desc" }, "owner")).toEqual({
      value: "owner",
      order: "asc",
    });
  });
  test("active key toggles", () => {
    expect(nextSort({ value: "name", order: "asc" }, "name").order).toBe(
      "desc",
    );
    expect(nextSort({ value: "name", order: "desc" }, "name").order).toBe(
      "asc",
    );
    expect(nextSort({ value: "name" }, "name").order).toBe("desc");
  });
});

describe("sameItems", () => {
  const a = { id: 1 };
  const b = { id: 2 };
  test("compares by identity, not array reference", () => {
    expect(sameItems([a, b], [a, b])).toBe(true);
    expect(sameItems([a], [a, b])).toBe(false);
    expect(sameItems([a, b], [b, a])).toBe(false);
  });
});

describe("holdItems", () => {
  const held = ["x", "y"];
  test("keeps previous rows during the first load of a new query", () => {
    expect(holdItems([], held, { loading: true })).toBe(held);
  });
  test("a background refetch shows the real empty result", () => {
    expect(holdItems([], held, { fetching: true })).toEqual([]);
  });
  test("new rows always win", () => {
    const next = ["z"];
    expect(holdItems(next, held, { loading: true })).toBe(next);
  });
  test("settled or failed loads show the real (empty) result", () => {
    expect(holdItems([], held, {})).toEqual([]);
    expect(holdItems([], held, { loading: true, error: "boom" })).toEqual([]);
  });
});

describe("nextHeld", () => {
  const held = ["x"];
  test("keeps held while a first load is pending", () => {
    expect(nextHeld([], held, { loading: true })).toBe(held);
  });
  test("clears when the query settles empty", () => {
    expect(nextHeld([], held, {})).toEqual([]);
    expect(nextHeld([], held, { fetching: true })).toEqual([]);
  });
  test("follows new rows and keeps identity when unchanged", () => {
    const next = ["z"];
    expect(nextHeld(next, held, {})).toBe(next);
    expect(nextHeld(["x"], held, {})).toBe(held);
  });
});

describe("resolveLoad", () => {
  test("loading with rows on screen becomes fetching", () => {
    expect(resolveLoad({ loading: true }, 3)).toEqual({
      loading: false,
      fetching: true,
    });
  });
  test("first load keeps the skeleton", () => {
    const load = { loading: true };
    expect(resolveLoad(load, 0)).toBe(load);
  });
});

import { pagerPlacement } from "@/registry/bases/radix/components/resource-rows-logic";

describe("pagerPlacement", () => {
  test("defaults to the bottom", () => {
    expect(pagerPlacement({ total: 10 })).toEqual({ top: false, bottom: true });
  });
  test("top moves it above the rows", () => {
    expect(pagerPlacement({ total: 10, placement: "top" })).toEqual({
      top: true,
      bottom: false,
    });
  });
  test("no pager without rows or pagination", () => {
    expect(pagerPlacement({ total: 0, placement: "top" })).toEqual({
      top: false,
      bottom: false,
    });
    expect(pagerPlacement(undefined)).toEqual({ top: false, bottom: false });
  });
});
