import { describe, expect, it } from "vitest";

import {
  asideShouldStick,
  detailAnnouncement,
  duplicatePrimary,
  mobileOrder,
  resolveDetailState,
} from "@/registry/bases/radix/components/detail-layout-logic";

describe("resolveDetailState", () => {
  it("is ready by default", () => {
    expect(resolveDetailState({ hasData: true })).toBe("ready");
  });
  it("lets forbidden beat loading", () => {
    expect(resolveDetailState({ allowed: false, loading: true })).toBe(
      "forbidden",
    );
  });
  it("lets feature-off beat forbidden", () => {
    expect(resolveDetailState({ featureOn: false, allowed: false })).toBe(
      "feature-off",
    );
  });
  it("shows ready while loading with cached data", () => {
    expect(resolveDetailState({ loading: true, hasData: true })).toBe("ready");
  });
  it("shows the skeleton while loading with no data", () => {
    expect(resolveDetailState({ loading: true })).toBe("loading");
  });
  it("splits failures by data", () => {
    expect(resolveDetailState({ failed: true, hasData: true })).toBe(
      "stale-error",
    );
    expect(resolveDetailState({ failed: true })).toBe("error");
  });
  it("shows not-found once loading is over", () => {
    expect(resolveDetailState({ notFound: true, loading: false })).toBe(
      "not-found",
    );
  });
});

describe("detailAnnouncement", () => {
  it("names each kind", () => {
    expect(detailAnnouncement("loading", "project")).toBe("Loading project");
    expect(detailAnnouncement("error", "project")).toBe(
      "Could not load project",
    );
    expect(detailAnnouncement("stale-error", "project")).toBe(
      "Could not refresh project",
    );
    expect(detailAnnouncement("not-found", "project")).toBe(
      "Project not found",
    );
    expect(detailAnnouncement("forbidden", "project")).toBe(
      "You do not have access to this project",
    );
    expect(detailAnnouncement("feature-off")).toBe("This feature is off");
  });
  it("is silent when ready and falls back to record", () => {
    expect(detailAnnouncement("ready", "project")).toBe("");
    expect(detailAnnouncement("loading", " ")).toBe("Loading record");
  });
});

describe("mobileOrder", () => {
  it("puts the aside first only for before", () => {
    expect(mobileOrder("before")).toEqual(["aside", "main"]);
    expect(mobileOrder("after")).toEqual(["main", "aside"]);
    expect(mobileOrder()).toEqual(["main", "aside"]);
  });
});

describe("asideShouldStick", () => {
  it("sticks only when the aside fits under the offset", () => {
    expect(
      asideShouldStick({
        asideHeight: 400,
        viewportHeight: 800,
        topOffset: 100,
      }),
    ).toBe(true);
    expect(
      asideShouldStick({
        asideHeight: 750,
        viewportHeight: 800,
        topOffset: 100,
      }),
    ).toBe(false);
    expect(
      asideShouldStick({ asideHeight: 0, viewportHeight: 800, topOffset: 100 }),
    ).toBe(false);
  });
});

describe("duplicatePrimary", () => {
  it("renders the primary once per breakpoint", () => {
    expect(duplicatePrimary({ hasBar: true, isDesktop: false })).toBe("bar");
    expect(duplicatePrimary({ hasBar: true, isDesktop: true })).toBe("header");
    expect(duplicatePrimary({ hasBar: false, isDesktop: false })).toBe(
      "header",
    );
  });
});
