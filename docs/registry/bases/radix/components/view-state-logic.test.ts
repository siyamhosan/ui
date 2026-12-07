import { describe, expect, test } from "vitest";

import {
  isSkeletonVariant,
  resolveViewState,
  viewStateAnnouncement,
} from "@/registry/bases/radix/components/view-state-logic";

describe("resolveViewState", () => {
  test("rows always win; a failure then becomes a stale banner", () => {
    expect(resolveViewState({ count: 2, loading: true })).toEqual({
      kind: "content",
      stale: false,
    });
    expect(resolveViewState({ count: 2, failed: true })).toEqual({
      kind: "content",
      stale: true,
    });
  });

  test("no rows: loading beats error beats empty", () => {
    expect(
      resolveViewState({ count: 0, loading: true, failed: true }).kind,
    ).toBe("loading");
    expect(resolveViewState({ count: 0, failed: true }).kind).toBe("error");
    expect(resolveViewState({ count: 0 }).kind).toBe("empty");
  });

  test("filtered empty is no-results", () => {
    expect(resolveViewState({ count: 0, filtered: true }).kind).toBe(
      "no-results",
    );
  });
});

describe("viewStateAnnouncement", () => {
  const say = (i: Parameters<typeof resolveViewState>[0], fetching = false) =>
    viewStateAnnouncement(resolveViewState(i), "projects", fetching);

  test("covers each rung", () => {
    expect(say({ count: 0, loading: true })).toBe("Loading projects");
    expect(say({ count: 0, failed: true })).toBe("Could not load projects");
    expect(say({ count: 0 })).toBe("No projects");
    expect(say({ count: 0, filtered: true })).toBe(
      "No projects match your filters",
    );
    expect(say({ count: 3, failed: true })).toBe("Could not refresh projects");
  });

  test("content is silent unless refetching", () => {
    expect(say({ count: 3 })).toBe("");
    expect(say({ count: 3 }, true)).toBe("Updating projects");
  });
});

describe("isSkeletonVariant", () => {
  test("accepts the page, form and video shapes", () => {
    for (const v of ["list", "table", "cards", "page", "form", "video"])
      expect(isSkeletonVariant(v)).toBe(true);
    expect(isSkeletonVariant("grid")).toBe(false);
    expect(isSkeletonVariant({ type: "div" })).toBe(false);
  });
});
