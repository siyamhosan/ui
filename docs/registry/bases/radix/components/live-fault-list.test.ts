import { expect, test } from "vitest";

import {
  faultActionKind,
  faultsForPerson,
} from "@/registry/bases/radix/components/live-fault-list";

test("action kind follows the field that is set", () => {
  expect(faultActionKind({ id: "a", label: "Fix", onSelect: () => {} })).toBe(
    "button",
  );
  expect(faultActionKind({ id: "a", label: "Place", href: "/g" })).toBe("link");
  expect(
    faultActionKind({ id: "a", label: "Advice", text: "Re-open the camera" }),
  ).toBe("text");
});
test("a link that is not allowed becomes a disabled button with its reason", () => {
  expect(
    faultActionKind({
      id: "a",
      label: "Place",
      href: "/g",
      disabledReason: "Needs access",
    }),
  ).toBe("button");
});
test("faultsForPerson filters by personId", () => {
  const f = (id: string, personId?: string) => ({
    id,
    severity: "error" as const,
    label: id,
    personId,
  });
  expect(
    faultsForPerson([f("1", "p1"), f("2", "p2"), f("3")], "p1").map(
      (x) => x.id,
    ),
  ).toEqual(["1"]);
});
