import { describe, expect, test } from "vitest";

import {
  formatCount,
  itemAccessibleName,
  visibleItems,
} from "@/registry/bases/radix/components/section-tabs-nav-logic";

describe("section nav", () => {
  test("hides hidden items", () => {
    const out = visibleItems([{ key: "a", hidden: true }, { key: "b" }]);
    expect(out.map((i) => i.key)).toEqual(["b"]);
  });
  test("caps counts", () => {
    expect(formatCount(7)).toBe("7");
    expect(formatCount(100)).toBe("99+");
  });
  test("accessible name includes count", () => {
    expect(
      itemAccessibleName({ key: "f", label: "Failed", href: "#", count: 3 }),
    ).toBe("Failed, 3");
    expect(itemAccessibleName({ key: "f", label: "Failed", href: "#" })).toBe(
      "Failed",
    );
  });
});
