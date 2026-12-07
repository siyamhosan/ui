import { describe, expect, it } from "vitest";

import {
  errorAnnouncement,
  errorCount,
  nextOpenState,
  normalizeHash,
  pluralize,
  sectionIds,
  shouldOpen,
} from "@/registry/bases/radix/components/section-card-logic";

describe("sectionIds", () => {
  it("is deterministic", () => {
    expect(sectionIds("profile")).toEqual({
      section: "profile",
      title: "profile-title",
      content: "profile-content",
      summary: "profile-summary",
    });
  });
});

describe("normalizeHash", () => {
  it("strips the leading hash and decodes", () => {
    expect(normalizeHash("#a%20b")).toBe("a b");
    expect(normalizeHash("plain")).toBe("plain");
  });
  it("keeps malformed encoding as is", () => {
    expect(normalizeHash("#%E0%A4%A")).toBe("%E0%A4%A");
  });
});

describe("shouldOpen", () => {
  it("opens when the hash is the section id", () => {
    expect(shouldOpen({ hash: "#notifications", id: "notifications" })).toBe(
      true,
    );
  });
  it("opens when the hash is a descendant id", () => {
    expect(
      shouldOpen({ hash: "#email", id: "n", descendantIds: ["email"] }),
    ).toBe(true);
  });
  it("handles percent-encoding", () => {
    expect(shouldOpen({ hash: "#a%20b", id: "a b" })).toBe(true);
  });
  it("stays closed for an empty or unrelated hash", () => {
    expect(shouldOpen({ hash: "", id: "n" })).toBe(false);
    expect(shouldOpen({ hash: "#", id: "n" })).toBe(false);
    expect(shouldOpen({ hash: "#other", id: "n" })).toBe(false);
  });
  it("opens for errors or an existing user open", () => {
    expect(shouldOpen({ hash: "", id: "n", hasError: true })).toBe(true);
    expect(shouldOpen({ hash: "", id: "n", userOpen: true })).toBe(true);
  });
});

describe("nextOpenState", () => {
  it("toggles", () => {
    expect(nextOpenState(false, { type: "toggle" })).toBe(true);
    expect(nextOpenState(true, { type: "toggle" })).toBe(false);
  });
  it("hash and error only ever open", () => {
    expect(nextOpenState(true, { type: "hash", matches: false })).toBe(true);
    expect(nextOpenState(false, { type: "hash", matches: true })).toBe(true);
    expect(nextOpenState(false, { type: "error", count: 0 })).toBe(false);
    expect(nextOpenState(false, { type: "error", count: 2 })).toBe(true);
  });
  it("set overrides", () => {
    expect(nextOpenState(true, { type: "set", open: false })).toBe(false);
  });
});

describe("errors", () => {
  it("counts invalid fields", () => {
    expect(errorCount([{ invalid: true }, { invalid: false }])).toBe(1);
  });
  it("pluralizes", () => {
    expect(pluralize(1, "error")).toBe("1 error");
    expect(pluralize(2, "error")).toBe("2 errors");
  });
  it("builds the announcement", () => {
    expect(errorAnnouncement("Contact", 2)).toBe(
      "Section Contact has 2 errors.",
    );
    expect(errorAnnouncement("Contact", 0)).toBe("");
  });
});
