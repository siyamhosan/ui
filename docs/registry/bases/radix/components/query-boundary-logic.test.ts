import { expect, test } from "vitest";

import {
  defaultIsEmpty,
  errorMessage,
} from "@/registry/bases/radix/components/query-boundary-logic";

test("error message from Error, string, or fallback", () => {
  expect(errorMessage(new Error("boom"))).toBe("boom");
  expect(errorMessage("nope")).toBe("nope");
  expect(errorMessage(new Error(""))).toBe("Something went wrong. Try again.");
  expect(errorMessage(undefined)).toBe("Something went wrong. Try again.");
});

test("only empty arrays are empty by default", () => {
  expect(defaultIsEmpty([])).toBe(true);
  expect(defaultIsEmpty([1])).toBe(false);
  expect(defaultIsEmpty({})).toBe(false);
  expect(defaultIsEmpty(null)).toBe(false);
});
