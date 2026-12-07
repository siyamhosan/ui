import { describe, expect, it } from "vitest";

import {
  breakpointQuery,
  breakpointWidth,
  contentHeightClass,
  resolveMode,
  shouldKeepOpenOnSwitch,
} from "@/registry/bases/radix/components/responsive-popover-logic";

describe("resolveMode", () => {
  it("honours forced modes", () => {
    expect(resolveMode({ mode: "drawer", isPhone: false })).toBe("drawer");
    expect(resolveMode({ mode: "popover", isPhone: true })).toBe("popover");
  });
  it("follows the viewport in auto", () => {
    expect(resolveMode({ isPhone: true })).toBe("drawer");
    expect(resolveMode({ mode: "auto", isPhone: false })).toBe("popover");
  });
});

describe("breakpointQuery", () => {
  it("maps names and numbers", () => {
    expect(breakpointQuery("sm")).toBe("(max-width: 639px)");
    expect(breakpointQuery("md")).toBe("(max-width: 767px)");
    expect(breakpointQuery("lg")).toBe("(max-width: 1023px)");
    expect(breakpointQuery(900)).toBe("(max-width: 899px)");
  });
  it("falls back for invalid input", () => {
    expect(breakpointQuery()).toBe("(max-width: 767px)");
    expect(breakpointWidth(-5)).toBe(768);
    expect(breakpointWidth("xl" as never)).toBe(768);
  });
});

describe("contentHeightClass", () => {
  it("uses the override or a mode default", () => {
    expect(contentHeightClass("drawer")).toContain("85dvh");
    expect(contentHeightClass("popover")).toContain("available-height");
    expect(contentHeightClass("popover", "max-h-40")).toBe("max-h-40");
  });
});

describe("shouldKeepOpenOnSwitch", () => {
  it("keeps the open state", () => {
    expect(shouldKeepOpenOnSwitch("popover", "drawer", true)).toBe(true);
    expect(shouldKeepOpenOnSwitch("drawer", "popover", false)).toBe(false);
  });
});
