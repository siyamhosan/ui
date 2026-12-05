import { describe, expect, test } from "vitest";

import {
  clampIndex,
  hasDetails,
  imageItems,
  metaSummary,
  moveIndex,
  shortHash,
} from "@/registry/bases/radix/components/evidence-viewer-logic";

describe("evidence logic", () => {
  test("shortHash keeps short values whole", () => {
    expect(shortHash("abc")).toBe("abc");
    expect(shortHash("9f86d081884c7d659a2feaa0c55ad015")).toBe("9f86d081…d015");
  });
  test("moveIndex clamps", () => {
    expect(moveIndex(0, -1, 3)).toBe(0);
    expect(moveIndex(2, 1, 3)).toBe(2);
    expect(moveIndex(1, 1, 3)).toBe(2);
    expect(moveIndex(0, 1, 0)).toBe(0);
  });
  test("metaSummary skips unknowns", () => {
    expect(metaSummary(undefined)).toBe("");
    expect(metaSummary({ width: 800, height: 600, bytes: 2048 })).toBe(
      "800 × 600 · 2 KB",
    );
    expect(metaSummary({ bytes: 100 })).toBe("100 B");
  });
  test("clampIndex keeps the lightbox inside the list", () => {
    expect(clampIndex(5, 3)).toBe(2);
    expect(clampIndex(-1, 3)).toBe(0);
    expect(clampIndex(1, 3)).toBe(1);
    expect(clampIndex(Number.NaN, 3)).toBe(0);
    expect(clampIndex(2, 0)).toBe(0);
  });
  test("imageItems builds an ad-hoc gallery", () => {
    const items = imageItems(["/a.png", { src: "/b.png", name: "Front" }]);
    expect(items.map((i) => i.name)).toEqual(["Image 1", "Front"]);
    expect(new Set(items.map((i) => i.id)).size).toBe(2);
    expect(items.every((i) => i.kind === "image")).toBe(true);
  });
  test("a bare image has no details column", () => {
    const [bare] = imageItems(["/a.png"]);
    expect(bare && hasDetails(bare)).toBe(false);
    expect(bare && hasDetails({ ...bare, meta: { bytes: 1 } })).toBe(true);
    expect(bare && hasDetails({ ...bare, kind: "pdf" })).toBe(true);
  });
});
