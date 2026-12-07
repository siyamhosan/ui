import { describe, expect, it } from "vitest";

import {
  columnWidthKey,
  leaveDecision,
  numberSections,
  resolveFormState,
  stickyMode,
  submitDisabledReason,
} from "@/registry/bases/radix/components/form-layout-logic";

describe("resolveFormState", () => {
  it("maps each kind to a view", () => {
    expect(resolveFormState(undefined).view).toBe("form");
    expect(resolveFormState({ kind: "ready" }).view).toBe("form");
    expect(resolveFormState({ kind: "loading" }).view).toBe("skeleton");
    expect(resolveFormState({ kind: "error" }).view).toBe("error");
    expect(resolveFormState({ kind: "forbidden" }).view).toBe("forbidden");
    expect(resolveFormState({ kind: "feature-off" }).view).toBe("feature-off");
    expect(resolveFormState({ kind: "not-found" }).view).toBe("not-found");
    expect(resolveFormState({ kind: "empty" }).view).toBe("empty");
  });

  it("hides actions behind a success result", () => {
    expect(resolveFormState(undefined, { resultSuccess: true })).toEqual({
      view: "form",
      showActions: false,
      busy: false,
    });
  });

  it("keeps the form while pending", () => {
    expect(resolveFormState({ kind: "ready" }, { pending: true })).toEqual({
      view: "form",
      showActions: true,
      busy: true,
    });
  });

  it("shows no actions outside the form view", () => {
    expect(resolveFormState({ kind: "loading" }).showActions).toBe(false);
    expect(resolveFormState({ kind: "error" }).showActions).toBe(false);
  });
});

describe("numberSections", () => {
  it("gives no numbers when none is set", () => {
    expect(numberSections([{}, {}])).toEqual([null, null]);
  });

  it("continues auto numbers", () => {
    expect(numberSections([{ number: "auto" }, { number: "auto" }])).toEqual([
      1, 2,
    ]);
  });

  it("continues after an explicit number", () => {
    expect(
      numberSections([{ number: 1 }, { number: 4 }, { number: "auto" }]),
    ).toEqual([1, 4, 5]);
  });

  it("leaves unset sections unnumbered in a mixed list", () => {
    expect(
      numberSections([{ number: "auto" }, {}, { number: "auto" }]),
    ).toEqual([1, null, 2]);
  });
});

describe("stickyMode", () => {
  const base = { isPhone: false, formTall: false, resultShown: false };

  it("is sticky on phones in auto", () => {
    expect(stickyMode("auto", { ...base, isPhone: true })).toBe("sticky");
  });

  it("is inline on a short desktop form in auto", () => {
    expect(stickyMode("auto", base)).toBe("inline");
  });

  it("is sticky on a tall desktop form in auto", () => {
    expect(stickyMode("auto", { ...base, formTall: true })).toBe("sticky");
  });

  it("is always inline for never", () => {
    expect(stickyMode("never", { ...base, isPhone: true })).toBe("inline");
  });

  it("is always sticky for always", () => {
    expect(stickyMode("always", base)).toBe("sticky");
  });

  it("is inline once a result shows", () => {
    expect(
      stickyMode("always", { ...base, isPhone: true, resultShown: true }),
    ).toBe("inline");
  });
});

describe("columnWidthKey", () => {
  it("keeps known widths and falls back to narrow", () => {
    expect(columnWidthKey("form")).toBe("form");
    expect(columnWidthKey("narrow")).toBe("narrow");
    expect(columnWidthKey("huge")).toBe("narrow");
    expect(columnWidthKey(undefined)).toBe("narrow");
  });
});

describe("leaveDecision", () => {
  it("asks when dirty", () => {
    expect(leaveDecision(true, false)).toBe("ask");
  });

  it("does not ask when clean", () => {
    expect(leaveDecision(false, false)).toBe("proceed");
  });

  it("does not ask after success", () => {
    expect(leaveDecision(true, true)).toBe("proceed");
  });
});

describe("submitDisabledReason", () => {
  it("explains a pending save", () => {
    expect(submitDisabledReason({ pending: true })).toMatch(/progress/);
  });

  it("puts blockers before the clean check", () => {
    expect(
      submitDisabledReason({
        issues: [{ message: "a" }, { message: "b" }],
        requireDirty: true,
        dirty: false,
      }),
    ).toBe("Fix 2 problems first.");
    expect(submitDisabledReason({ issues: [{ message: "a" }] })).toBe(
      "Fix 1 problem first.",
    );
  });

  it("asks for a change when clean and a change is required", () => {
    expect(submitDisabledReason({ requireDirty: true, dirty: false })).toBe(
      "Make a change to continue.",
    );
  });

  it("allows submit otherwise", () => {
    expect(
      submitDisabledReason({ requireDirty: true, dirty: true }),
    ).toBeNull();
    expect(submitDisabledReason({})).toBeNull();
  });
});
