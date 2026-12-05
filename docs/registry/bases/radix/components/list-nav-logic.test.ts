import { expect, test } from "vitest";

import {
  arrowTarget,
  bindSteps,
  PREV_NEXT_KEYS,
  ROW_KEYS,
  stepKeys,
  UP_DOWN_ARROWS,
} from "@/registry/bases/radix/components/list-nav-logic";

const ids = ["a", "b", "c", "d"];

test("row keys: Down and j go one row down, Up and k one row up", () => {
  expect(arrowTarget(ids, "b", "ArrowDown", ROW_KEYS)).toBe("c");
  expect(arrowTarget(ids, "b", "j", ROW_KEYS)).toBe("c");
  expect(arrowTarget(ids, "b", "ArrowUp", ROW_KEYS)).toBe("a");
  expect(arrowTarget(ids, "b", "k", ROW_KEYS)).toBe("a");
});

test("row keys: Home and End jump to either end from anywhere", () => {
  expect(arrowTarget(ids, "c", "Home", ROW_KEYS)).toBe("a");
  expect(arrowTarget(ids, "b", "End", ROW_KEYS)).toBe("d");
  expect(arrowTarget(ids, null, "End", ROW_KEYS)).toBe("d");
});

test("stops at the ends instead of wrapping", () => {
  expect(arrowTarget(ids, "d", "j", ROW_KEYS)).toBeNull();
  expect(arrowTarget(ids, "a", "k", ROW_KEYS)).toBeNull();
});

test("with no active row a step lands on the first", () => {
  expect(arrowTarget(ids, null, "k", ROW_KEYS)).toBe("a");
  expect(arrowTarget(ids, "gone", "j", ROW_KEYS)).toBe("a");
});

test("prev/next keys: Left/Right and [ / ]", () => {
  expect(arrowTarget(ids, "b", "]", PREV_NEXT_KEYS)).toBe("c");
  expect(arrowTarget(ids, "b", "ArrowRight", PREV_NEXT_KEYS)).toBe("c");
  expect(arrowTarget(ids, "b", "[", PREV_NEXT_KEYS)).toBe("a");
  expect(arrowTarget(ids, "b", "ArrowLeft", PREV_NEXT_KEYS)).toBe("a");
  expect(arrowTarget(ids, "b", "ArrowDown", PREV_NEXT_KEYS)).toBeNull();
});

test("Up/Down arrows ignore j/k and Home/End", () => {
  expect(arrowTarget(ids, "a", "ArrowDown", UP_DOWN_ARROWS)).toBe("b");
  expect(arrowTarget(ids, "a", "j", UP_DOWN_ARROWS)).toBeNull();
  expect(arrowTarget(ids, "a", "End", UP_DOWN_ARROWS)).toBeNull();
});

test("an empty list or an unknown key does nothing", () => {
  expect(arrowTarget([], null, "j", ROW_KEYS)).toBeNull();
  expect(arrowTarget(ids, "a", "Enter", ROW_KEYS)).toBeNull();
});

test("stepKeys shows the keys of one step as a person reads them", () => {
  expect(stepKeys(ROW_KEYS, 1)).toEqual(["↓", "J"]);
  expect(stepKeys(ROW_KEYS, "first")).toEqual(["Home"]);
  expect(stepKeys(PREV_NEXT_KEYS, -1)).toEqual(["←", "["]);
});

test("bindSteps gives every key of a step map the same handler", () => {
  const fn = () => {};
  const map = bindSteps(PREV_NEXT_KEYS, fn);
  expect(Object.keys(map).sort()).toEqual(
    ["ArrowLeft", "ArrowRight", "[", "]"].sort(),
  );
  expect(Object.values(map).every((f) => f === fn)).toBe(true);
});
