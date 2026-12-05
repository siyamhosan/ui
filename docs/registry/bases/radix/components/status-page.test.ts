import { describe, expect, test } from "vitest";

import {
  defaultActions,
  STATUS_COPY,
} from "@/registry/bases/radix/components/status-page-logic";

describe("defaultActions", () => {
  test("retry leads when available", () => {
    expect(defaultActions("error", true)).toEqual(["retry", "reload"]);
    expect(defaultActions("error", false)).toEqual(["reload", "home"]);
    expect(defaultActions("offline", true)).toEqual(["retry"]);
    expect(defaultActions("offline", false)).toEqual(["reload"]);
  });
  test("navigation kinds", () => {
    expect(defaultActions("not-found", true)).toEqual(["home"]);
    expect(defaultActions("forbidden", false)).toEqual(["home"]);
    expect(defaultActions("expired", false)).toEqual(["sign-in"]);
  });
  test("every kind has copy", () => {
    for (const k of Object.keys(STATUS_COPY)) {
      expect(
        STATUS_COPY[k as keyof typeof STATUS_COPY].title.length,
      ).toBeGreaterThan(0);
    }
  });
});
