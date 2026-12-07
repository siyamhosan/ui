import { describe, expect, it } from "vitest";

import {
  asideVisible,
  attemptAdvance,
  backTarget,
  footerLabels,
  mergeResume,
  nextAction,
  reachedIndex,
  resolveStep,
  stepAnnouncement,
  stepDocumentTitle,
} from "@/registry/bases/radix/components/wizard-layout-logic";

const steps = [
  { id: "a", label: "Customer" },
  { id: "b", label: "Items", optional: true },
  { id: "c", label: "Review" },
];

describe("resolveStep", () => {
  it("keeps a reachable id", () => {
    expect(resolveStep(steps, "b", 1)).toEqual({ id: "b", redirected: false });
  });
  it("redirects an unknown id", () => {
    expect(resolveStep(steps, "zzz", 2)).toEqual({ id: "a", redirected: true });
  });
  it("redirects an id beyond furthest", () => {
    expect(resolveStep(steps, "c", 0)).toEqual({ id: "a", redirected: true });
  });
  it("handles no steps", () => {
    expect(resolveStep([], "a", 0)).toEqual({ id: null, redirected: true });
  });
  it("treats a missing request as a redirect to the first step", () => {
    expect(resolveStep(steps, undefined, 0)).toEqual({
      id: "a",
      redirected: true,
    });
  });
});

describe("nextAction and backTarget", () => {
  it("moves through first, middle and last", () => {
    expect(nextAction(steps, "a")).toEqual({ kind: "next", step: steps[1] });
    expect(nextAction(steps, "b")).toEqual({ kind: "next", step: steps[2] });
    expect(nextAction(steps, "c")).toEqual({ kind: "finish" });
  });
  it("does not skip optional steps on next", () => {
    const action = nextAction(steps, "a");
    expect(action.kind === "next" && action.step.id).toBe("b");
  });
  it("goes back to the previous step", () => {
    expect(backTarget(steps, "a")).toBeNull();
    expect(backTarget(steps, "c")?.id).toBe("b");
  });
});

describe("attemptAdvance", () => {
  it("passes without validate and moves furthest", async () => {
    expect(await attemptAdvance(steps, "a", 0)).toEqual({
      ok: true,
      furthest: 1,
    });
  });
  it("returns a sync problem", async () => {
    const s = [{ id: "a", validate: () => "Pick one." }, { id: "b" }];
    expect(await attemptAdvance(s, "a", 0)).toEqual({
      ok: false,
      problem: "Pick one.",
    });
  });
  it("awaits an async validate", async () => {
    const s = [{ id: "a", validate: async () => null }, { id: "b" }];
    expect(await attemptAdvance(s, "a", 0)).toEqual({ ok: true, furthest: 1 });
  });
  it("treats a rejection as a problem", async () => {
    const s = [
      {
        id: "a",
        validate: async () => {
          throw new Error("Server said no.");
        },
      },
      { id: "b" },
    ];
    expect(await attemptAdvance(s, "a", 0)).toEqual({
      ok: false,
      problem: "Server said no.",
    });
  });
  it("never lowers furthest", async () => {
    const result = await attemptAdvance(steps, "a", 2);
    expect(result).toEqual({ ok: true, furthest: 2 });
  });
});

describe("footerLabels", () => {
  it("defaults to Continue", () => {
    expect(footerLabels(steps, "a").next).toBe("Continue");
  });
  it("names the next step", () => {
    expect(footerLabels(steps, "a", (s) => `Continue to ${s.id}`).next).toBe(
      "Continue to b",
    );
  });
  it("uses the finish label on the last step", () => {
    expect(footerLabels(steps, "c", undefined, "Create invoice").next).toBe(
      "Create invoice",
    );
  });
});

describe("titles", () => {
  it("formats the document title", () => {
    expect(stepDocumentTitle(1, 3, "Items", "New invoice")).toBe(
      "Step 2 of 3: Items - New invoice",
    );
    expect(stepDocumentTitle(0, 3, "Customer")).toBe("Step 1 of 3: Customer");
  });
  it("formats the announcement", () => {
    expect(stepAnnouncement(2, 3, "Review")).toBe("Step 3 of 3: Review");
  });
});

describe("asideVisible", () => {
  it("shows from the given step on", () => {
    expect(asideVisible(steps, "a", "c")).toBe(false);
    expect(asideVisible(steps, "c", "c")).toBe(true);
    expect(asideVisible(steps, "c", "b")).toBe(true);
  });
  it("is false for an unknown step and true without fromStep", () => {
    expect(asideVisible(steps, "c", "nope")).toBe(false);
    expect(asideVisible(steps, "a", undefined)).toBe(true);
  });
});

describe("mergeResume", () => {
  it("drops answers for unknown steps", () => {
    const merged = mergeResume(
      { answers: { a: 1, gone: 2 }, furthest: 1 },
      steps,
    );
    expect(merged).toEqual({ answers: { a: 1 }, furthest: 1 });
  });
  it("clamps furthest", () => {
    expect(mergeResume({ answers: {}, furthest: 9 }, steps).furthest).toBe(2);
    expect(mergeResume({ answers: {}, furthest: -4 }, steps).furthest).toBe(0);
    expect(
      mergeResume({ answers: {}, furthest: Number.NaN }, steps).furthest,
    ).toBe(0);
  });
});

describe("reachedIndex", () => {
  it("takes the larger of the prop and what was reached here", () => {
    expect(reachedIndex(undefined, 0, 3)).toBe(0);
    expect(reachedIndex(1, 2, 3)).toBe(2);
    expect(reachedIndex(2, 0, 3)).toBe(2);
  });

  it("clamps to the step range", () => {
    expect(reachedIndex(9, 0, 3)).toBe(2);
    expect(reachedIndex(Number.NaN, 0, 3)).toBe(0);
    expect(reachedIndex(undefined, 0, 0)).toBe(0);
  });

  it("locks a deep-linked step beyond what was reached", () => {
    expect(
      resolveStep(steps, "c", reachedIndex(undefined, 0, 3)).redirected,
    ).toBe(true);
  });
});
