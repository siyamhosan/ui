import { expect, test } from "vitest";

import { spaceBelongsToTarget } from "@/registry/bases/radix/components/use-zoom-pan";

const el = (...tokens: string[]) =>
  ({
    closest: (sel: string) => (tokens.some((t) => sel.includes(t)) ? {} : null),
  }) as unknown as EventTarget;

test("Space stays with inputs, buttons, links and toggles", () => {
  for (const t of ["input", "textarea", "button", "a[href]", "[role=switch]"])
    expect(spaceBelongsToTarget(el(t))).toBe(true);
});
test("Space may pan from the stage itself", () => {
  expect(spaceBelongsToTarget(el())).toBe(false);
  expect(spaceBelongsToTarget(null)).toBe(false);
  expect(spaceBelongsToTarget({} as EventTarget)).toBe(false);
});
