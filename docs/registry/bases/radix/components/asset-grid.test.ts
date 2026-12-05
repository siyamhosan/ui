import { expect, test } from "vitest";

import {
  selectAllState,
  setAll,
} from "@/registry/bases/radix/components/asset-grid-logic";

test("selectAllState", () => {
  const ids = ["a", "b"];
  expect(selectAllState(ids, new Set())).toBe(false);
  expect(selectAllState(ids, new Set(["a"]))).toBe("indeterminate");
  expect(selectAllState(ids, new Set(["a", "b", "z"]))).toBe(true);
});

test("setAll does not mutate", () => {
  const base = new Set(["z"]);
  expect([...setAll(base, ["a", "b"], true)].sort()).toEqual(["a", "b", "z"]);
  expect([...setAll(new Set(["a", "z"]), ["a"], false)]).toEqual(["z"]);
});

import { assetState } from "@/registry/bases/radix/components/asset-grid-logic";

test("assetState: disabledReason blocks pick and open, pending blocks both", () => {
  expect(assetState({})).toEqual({ disabled: false, reason: undefined });
  expect(assetState({ disabledReason: "Too large" })).toEqual({
    disabled: true,
    reason: "Too large",
  });
  expect(assetState({}, true).disabled).toBe(true);
});
