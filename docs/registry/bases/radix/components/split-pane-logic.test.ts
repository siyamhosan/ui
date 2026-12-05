import { expect, test } from "vitest";

import { paneToFocus } from "@/registry/bases/radix/components/split-pane-logic";

test("selecting on a narrow screen focuses the detail pane", () => {
  expect(paneToFocus(false, true, true)).toBe("detail");
});

test("going back on a narrow screen focuses the list", () => {
  expect(paneToFocus(true, false, true)).toBe("master");
});

test("wide screens and unchanged values never move focus", () => {
  expect(paneToFocus(false, true, false)).toBeNull();
  expect(paneToFocus(true, true, true)).toBeNull();
  expect(paneToFocus(false, false, true)).toBeNull();
});
