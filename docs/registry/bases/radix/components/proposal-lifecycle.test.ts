import { describe, expect, it } from "vitest";

import {
  lifecycleActions,
  lifecycleRail,
  lifecycleSteps,
  outcomeMessage,
  previewApplyActions,
  previewApplySteps,
  previewHasChanges,
  progressPercent,
  showNothingToChange,
} from "@/registry/bases/radix/components/proposal-lifecycle-logic";

describe("previewApply", () => {
  it("gates apply on a fresh preview with changes", () => {
    expect(previewApplyActions("idle").canApply).toBe(false);
    expect(previewApplyActions("previewed").canApply).toBe(true);
    expect(previewApplyActions("previewed", false).canApply).toBe(false);
    expect(previewApplyActions("applying").busy).toBe(true);
    expect(previewApplyActions("previewed").canPreview).toBe(true);
  });
  it("marks steps", () => {
    expect(previewApplySteps("idle")).toEqual([
      "current",
      "upcoming",
      "upcoming",
    ]);
    expect(previewApplySteps("applied")).toEqual(["done", "done", "done"]);
    expect(previewApplySteps("failed")[2]).toBe("failed");
  });
});

describe("lifecycle", () => {
  it("walks the stages", () => {
    expect(lifecycleSteps("proposed")).toEqual([
      "current",
      "upcoming",
      "upcoming",
      "upcoming",
    ]);
    expect(lifecycleSteps("committed")).toEqual([
      "done",
      "done",
      "done",
      "done",
    ]);
    expect(lifecycleSteps("committing", true)[2]).toBe("failed");
  });
  it("allows the right actions", () => {
    expect(lifecycleActions("proposed")).toMatchObject({
      canApprove: true,
      canCommit: false,
      canDiscard: true,
    });
    expect(lifecycleActions("approved").canCommit).toBe(true);
    expect(lifecycleActions("committing").busy).toBe(true);
    expect(lifecycleActions("committing", true).canCommit).toBe(true);
    expect(lifecycleActions("committed").canDiscard).toBe(false);
  });
});

import { toRailState } from "@/registry/bases/radix/components/proposal-lifecycle-logic";

describe("toRailState", () => {
  it("maps to StepRail states", () => {
    expect(toRailState("upcoming")).toBe("todo");
    expect(toRailState("failed")).toBe("error");
    expect(toRailState("done")).toBe("done");
  });
});

describe("previewApply running and overrides", () => {
  it("running is busy and blocks preview and apply", () => {
    const a = previewApplyActions("running");
    expect(a).toMatchObject({ busy: true, canPreview: false, canApply: false });
    expect(previewApplySteps("running")).toEqual([
      "done",
      "current",
      "upcoming",
    ]);
  });
  it("applied is terminal unless resettable", () => {
    expect(previewApplyActions("applied").canPreview).toBe(false);
    expect(previewApplyActions("applied").done).toBe(true);
    const r = previewApplyActions("applied", true, true);
    expect(r.canPreview).toBe(true);
    expect(r.done).toBe(false);
  });
  it("a string-only or empty summary can still apply (E-12)", () => {
    expect(previewHasChanges([{ value: "12 rows" }])).toBe(true);
    expect(previewHasChanges([])).toBe(true);
    expect(previewHasChanges(undefined)).toBe(true);
  });
  it("numeric summaries need a value above zero; an explicit flag wins", () => {
    expect(previewHasChanges([{ value: 0 }, { value: "x" }])).toBe(false);
    expect(previewHasChanges([{ value: 0 }, { value: 2 }])).toBe(true);
    expect(previewHasChanges([{ value: 0 }], true)).toBe(true);
    expect(previewHasChanges([{ value: 3 }], false)).toBe(false);
  });
});

describe("lifecycle rejected, read-only and overrides", () => {
  it("rejected shows a short rail ending in failure", () => {
    expect(lifecycleRail("rejected")).toEqual(["proposed", "rejected"]);
    expect(lifecycleSteps("rejected")).toEqual(["done", "failed"]);
    expect(lifecycleRail("proposed")).toEqual([
      "proposed",
      "approved",
      "committing",
      "committed",
    ]);
  });
  it("rejected allows nothing by default", () => {
    expect(lifecycleActions("rejected")).toEqual({
      canApprove: false,
      canCommit: false,
      canDiscard: false,
      busy: false,
    });
  });
  it("canDiscard override applies to any stage", () => {
    expect(
      lifecycleActions("committed", false, { canDiscard: true }).canDiscard,
    ).toBe(true);
    expect(
      lifecycleActions("proposed", false, { canDiscard: false }).canDiscard,
    ).toBe(false);
  });
  it("readOnly removes every action but keeps busy", () => {
    expect(lifecycleActions("proposed", false, { readOnly: true })).toEqual({
      canApprove: false,
      canCommit: false,
      canDiscard: false,
      busy: false,
    });
    expect(lifecycleActions("committing", false, { readOnly: true }).busy).toBe(
      true,
    );
  });
});

describe("outcomeMessage", () => {
  it("reads a string or a string description", () => {
    expect(outcomeMessage("Approved.")).toBe("Approved.");
    expect(outcomeMessage({ description: "Queued." })).toBe("Queued.");
    expect(outcomeMessage({ title: "T" })).toBeUndefined();
    expect(outcomeMessage(undefined)).toBeUndefined();
  });
});

describe("progressPercent", () => {
  it("rounds and clamps", () => {
    expect(progressPercent({ done: 1, total: 3 })).toBe(33);
    expect(progressPercent({ done: 5, total: 4 })).toBe(100);
    expect(progressPercent({ done: 0, total: 0 })).toBe(0);
  });
});

describe("showNothingToChange", () => {
  it("shows for a preview that found no changes", () => {
    expect(showNothingToChange("previewed", true, false)).toBe(true);
  });
  it("does not show once applied: the summary is empty because the change went through", () => {
    expect(showNothingToChange("applied", true, false)).toBe(false);
    expect(showNothingToChange("applying", true, false)).toBe(false);
  });
  it("does not show without a summary or when there are changes", () => {
    expect(showNothingToChange("previewed", false, false)).toBe(false);
    expect(showNothingToChange("previewed", true, true)).toBe(false);
  });
});
