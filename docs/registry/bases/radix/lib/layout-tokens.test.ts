import { describe, expect, it } from "vitest";

import {
  BOTTOM_CLEARANCE,
  CONTENT_WIDTH,
  fillHeight,
  stickyTop,
} from "@/registry/bases/radix/lib/layout-tokens";

describe("stickyTop", () => {
  it("clears the header and subnav by default", () => {
    expect(stickyTop()).toBe(
      "calc(var(--app-header-height, 0px) + var(--app-subnav-height, 0px))",
    );
  });

  it("adds an extra offset", () => {
    expect(stickyTop("0.5rem")).toBe(
      "calc(var(--app-header-height, 0px) + var(--app-subnav-height, 0px) + 0.5rem)",
    );
  });

  it("returns a bare var for a single part", () => {
    expect(stickyTop("0px", ["headerHeight"])).toBe(
      "var(--app-header-height, 0px)",
    );
  });
});

describe("fillHeight", () => {
  it("subtracts the shell chrome from the viewport", () => {
    expect(fillHeight()).toBe(
      "calc(100dvh - var(--app-header-height, 0px) - var(--app-subnav-height, 0px))",
    );
    expect(fillHeight("2rem")).toContain("- 2rem)");
  });
});

describe("tokens", () => {
  it("has a width for every size", () => {
    expect(Object.keys(CONTENT_WIDTH)).toEqual([
      "narrow",
      "form",
      "default",
      "wide",
      "full",
    ]);
    expect(BOTTOM_CLEARANCE).toContain("safe-area-inset-bottom");
  });
});
