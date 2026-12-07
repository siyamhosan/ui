import { describe, expect, it } from "vitest";

import {
  combineGates,
  defaultCopy,
  joinRequirements,
  requestSentence,
  resolveGate,
} from "@/registry/bases/radix/components/access-gate-logic";

describe("resolveGate", () => {
  it("lets loading win over everything", () => {
    expect(resolveGate({ allowed: true, loading: true })).toBe("pending");
    expect(resolveGate({ allowed: false, mode: "panel", loading: true })).toBe(
      "pending",
    );
  });
  it("always passes when allowed", () => {
    expect(resolveGate({ allowed: true, mode: "panel" })).toBe("pass");
  });
  it("returns the mode when denied", () => {
    expect(resolveGate({ allowed: false })).toBe("hide");
    expect(resolveGate({ allowed: false, mode: "disable" })).toBe("disable");
    expect(resolveGate({ allowed: false, mode: "readonly" })).toBe("readonly");
  });
});

describe("requestSentence", () => {
  it("uses the default template", () => {
    expect(requestSentence(undefined, "Billing access")).toBe(
      "I need Billing access to do this. Could you grant it?",
    );
  });
  it("falls back for an empty requirement", () => {
    expect(requestSentence(undefined, "  ")).toBe(
      "I need access to do this. Could you grant it?",
    );
  });
  it("accepts a string template or a function", () => {
    expect(requestSentence("Please give me {requirement}.", "Reports")).toBe(
      "Please give me Reports.",
    );
    expect(requestSentence((r) => `Need ${r}`, "Reports")).toBe("Need Reports");
    expect(requestSentence("Need {requirement}.", "$& plan")).toBe(
      "Need $& plan.",
    );
  });
});

describe("combineGates", () => {
  it("passes when every gate allows", () => {
    expect(combineGates({ allowed: true }, { allowed: true }).allowed).toBe(
      true,
    );
  });
  it("lists missing requirements once", () => {
    const out = combineGates(
      { allowed: false, requirement: "Billing access" },
      { allowed: true, requirement: "Skipped" },
      { allowed: false, requirement: "Reports access" },
      { allowed: false, requirement: "Billing access" },
    );
    expect(out.missing).toEqual(["Billing access", "Reports access"]);
    expect(out.requirement).toBe("Billing access and Reports access");
    expect(out.reason).toBe("no-permission");
  });
  it("prefers feature-off", () => {
    expect(
      combineGates(
        { allowed: false },
        { allowed: false, reason: "feature-off" },
      ).reason,
    ).toBe("feature-off");
  });
});

describe("joinRequirements", () => {
  it("joins lists", () => {
    expect(joinRequirements([])).toBe("");
    expect(joinRequirements(["A"])).toBe("A");
    expect(joinRequirements(["A", "B", "C"])).toBe("A, B and C");
  });
});

describe("defaultCopy", () => {
  it("separates permission from feature-off", () => {
    expect(defaultCopy("no-permission", "Billing access").title).toBe(
      "You need Billing access",
    );
    expect(defaultCopy("feature-off", "Webhooks").title).toBe(
      "Webhooks is turned off",
    );
    expect(defaultCopy().title).toBe("You do not have access");
  });
});
