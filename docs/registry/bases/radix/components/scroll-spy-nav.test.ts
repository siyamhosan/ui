import { describe, expect, it } from "vitest";

import {
  flattenLevels,
  nextActiveOnJump,
  pickActive,
  resolveHash,
  shouldUpdateHash,
  visibleItems,
} from "@/registry/bases/radix/components/scroll-spy-nav-logic";

const sections = [
  { id: "profile", top: -400, bottom: -50 },
  { id: "billing", top: -10, bottom: 300 },
  { id: "members", top: 300, bottom: 700 },
];

describe("pickActive", () => {
  it("returns null without sections", () => {
    expect(pickActive([], 80)).toBeNull();
  });
  it("picks the last section whose top passed the offset", () => {
    expect(pickActive(sections, 80)).toBe("billing");
    expect(pickActive(sections, 400)).toBe("members");
  });
  it("picks the first section before any has scrolled past", () => {
    const below = [
      { id: "a", top: 200, bottom: 500 },
      { id: "b", top: 500, bottom: 800 },
    ];
    expect(pickActive(below, 80)).toBe("a");
  });
  it("picks the last section at the end of the page", () => {
    expect(pickActive(sections, 80, true)).toBe("members");
  });
});

describe("nextActiveOnJump", () => {
  it("holds the target while locked", () => {
    expect(nextActiveOnJump("billing", "members")).toBe("members");
    expect(nextActiveOnJump("billing", null)).toBe("billing");
  });
});

describe("resolveHash", () => {
  const ids = ["billing", "danger zone"];
  it("strips the hash", () => {
    expect(resolveHash("#billing", ids)).toBe("billing");
  });
  it("decodes the id", () => {
    expect(resolveHash("#danger%20zone", ids)).toBe("danger zone");
  });
  it("returns null for unknown, empty or malformed hashes", () => {
    expect(resolveHash("#nope", ids)).toBeNull();
    expect(resolveHash("", ids)).toBeNull();
    expect(resolveHash("#%E0%A4%A", ids)).toBeNull();
  });
});

describe("items", () => {
  it("drops hidden items", () => {
    expect(visibleItems([{ id: "a", hidden: true }, { id: "b" }])).toEqual([
      { id: "b" },
    ]);
  });
  it("defaults the level to 1", () => {
    expect(
      flattenLevels([{ id: "a" }, { id: "b", level: 2 as const }]),
    ).toEqual([
      { id: "a", level: 1 },
      { id: "b", level: 2 },
    ]);
  });
});

describe("shouldUpdateHash", () => {
  it("skips unchanged hashes and nulls", () => {
    expect(shouldUpdateHash("#billing", "billing")).toBe(false);
    expect(shouldUpdateHash("", null)).toBe(false);
    expect(shouldUpdateHash("#profile", "billing")).toBe(true);
    expect(shouldUpdateHash("", "billing")).toBe(true);
  });
});
