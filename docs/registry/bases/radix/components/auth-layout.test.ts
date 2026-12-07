import { describe, expect, it } from "vitest";

import {
  authAnnouncement,
  authStateCopy,
  cardAlignment,
  resolveAuthStatus,
  shouldRefocus,
} from "@/registry/bases/radix/components/auth-layout-logic";

describe("resolveAuthStatus", () => {
  it("returns ready with no signals", () => {
    expect(resolveAuthStatus({})).toBe("ready");
  });
  it("feature-off beats loading", () => {
    expect(resolveAuthStatus({ featureEnabled: false, loading: true })).toBe(
      "feature-off",
    );
  });
  it("loading beats not-found", () => {
    expect(resolveAuthStatus({ loading: true, tokenState: "not-found" })).toBe(
      "loading",
    );
  });
  it("not-found beats expired, expired beats invalid", () => {
    expect(resolveAuthStatus({ tokenState: "not-found" })).toBe("not-found");
    expect(resolveAuthStatus({ tokenState: "expired" })).toBe("expired-link");
    expect(resolveAuthStatus({ tokenState: "invalid" })).toBe("invalid-link");
  });
  it("a bad token beats denied", () => {
    expect(resolveAuthStatus({ tokenState: "invalid", allowed: false })).toBe(
      "invalid-link",
    );
  });
  it("denied beats error, error beats success", () => {
    expect(resolveAuthStatus({ allowed: false, error: "x" })).toBe("denied");
    expect(resolveAuthStatus({ error: "x", done: true })).toBe("error");
    expect(resolveAuthStatus({ done: true })).toBe("success");
  });
  it("a valid token stays ready", () => {
    expect(resolveAuthStatus({ tokenState: "valid" })).toBe("ready");
  });
});

describe("authStateCopy", () => {
  it("returns defaults", () => {
    expect(authStateCopy("expired-link").title).toBe("This link has expired");
    expect(authStateCopy("denied").title).toBe("You do not have access");
  });
  it("replaces only the given keys", () => {
    const copy = authStateCopy("invalid-link", { title: "Bad invite" });
    expect(copy.title).toBe("Bad invite");
    expect(copy.description).toBe("Check the link or request a new one.");
  });
  it("ignores undefined overrides", () => {
    expect(authStateCopy("success", { title: undefined }).title).toBe(
      "All done",
    );
  });
});

describe("authAnnouncement", () => {
  it("uses status for success, alert for error, null for ready", () => {
    expect(authAnnouncement("success").role).toBe("status");
    expect(authAnnouncement("error").role).toBe("alert");
    expect(authAnnouncement("ready").role).toBeNull();
  });
  it("announces the given title instead of the default", () => {
    expect(authAnnouncement("success", "Invite accepted").text).toBe(
      "Invite accepted",
    );
    expect(authAnnouncement("error", "Custom").text).toBe("Custom");
  });
});

describe("shouldRefocus", () => {
  it("does not refocus when the status is unchanged", () => {
    expect(shouldRefocus("ready", "ready")).toBe(false);
  });
  it("does not refocus on loading to ready", () => {
    expect(shouldRefocus("loading", "ready")).toBe(false);
  });
  it("does not refocus into loading", () => {
    expect(shouldRefocus("ready", "loading")).toBe(false);
  });
  it("refocuses ready to expired-link and loading to success", () => {
    expect(shouldRefocus("ready", "expired-link")).toBe(true);
    expect(shouldRefocus("loading", "success")).toBe(true);
  });
});

describe("cardAlignment", () => {
  it("is top under 480 and center from 480", () => {
    expect(cardAlignment(479)).toBe("top");
    expect(cardAlignment(480)).toBe("center");
  });
});
