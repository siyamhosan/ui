import { describe, expect, it } from "vitest";

import {
  activeIssueSection,
  asideOrder,
  barState,
  issueCounts,
  resolveState,
  scrollMargin,
  sectionOfField,
  shouldGuardLeave,
  visibleSections,
} from "@/registry/bases/radix/components/editor-layout-logic";

const sections = [
  { id: "details", label: "Details" },
  { id: "billing", label: "Billing", fieldIds: ["card"] },
  { id: "danger", label: "Danger", hidden: true },
];

describe("asideOrder", () => {
  it("keeps the aside in the end column on desktop", () => {
    expect(asideOrder("before", true)).toBe("after");
    expect(asideOrder("after", true)).toBe("after");
  });
  it("follows the placement on phones", () => {
    expect(asideOrder("before", false)).toBe("before");
    expect(asideOrder("after", false)).toBe("after");
  });
  it("hides everywhere when hidden", () => {
    expect(asideOrder("hidden", true)).toBe("hidden");
    expect(asideOrder("hidden", false)).toBe("hidden");
  });
});

describe("scrollMargin", () => {
  it("adds the extra offset", () => {
    expect(scrollMargin(0)).toBe(0);
    expect(scrollMargin(64, 8)).toBe(72);
  });
  it("treats NaN and negatives as 0", () => {
    expect(scrollMargin(Number.NaN)).toBe(0);
    expect(scrollMargin(-5, 8)).toBe(8);
    expect(scrollMargin(10, Number.NaN)).toBe(10);
  });
  it("rounds to whole pixels", () => {
    expect(scrollMargin(63.6)).toBe(64);
  });
});

describe("visibleSections", () => {
  it("drops hidden sections and keeps order", () => {
    expect(visibleSections(sections).map((s) => s.id)).toEqual([
      "details",
      "billing",
    ]);
  });
  it("handles an empty list", () => {
    expect(visibleSections([])).toEqual([]);
  });
});

describe("activeIssueSection", () => {
  it("returns undefined without issues", () => {
    expect(activeIssueSection([], sections)).toBeUndefined();
  });
  it("returns the first section with a failing field", () => {
    expect(
      activeIssueSection(
        [{ fieldId: "card" }, { fieldId: "details-name" }],
        sections,
      ),
    ).toBe("billing");
  });
  it("ignores unknown fields and issues without a field", () => {
    expect(
      activeIssueSection([{}, { fieldId: "elsewhere" }], sections),
    ).toBeUndefined();
    expect(activeIssueSection([{ fieldId: "detailsx" }], sections)).toBe(
      undefined,
    );
  });
  it("counts issues per section", () => {
    expect(
      issueCounts(
        [{ fieldId: "details-a" }, { fieldId: "details-b" }, { fieldId: "x" }],
        sections,
      ),
    ).toEqual({ details: 2 });
  });
});

describe("barState", () => {
  const base = { dirty: false, saving: false, readOnly: false, blocked: false };
  it("hides discard when clean", () => {
    const s = barState(base);
    expect(s.showDiscard).toBe(false);
    expect(s.saveDisabled).toBe(true);
  });
  it("enables save when dirty", () => {
    const s = barState({ ...base, dirty: true });
    expect(s).toMatchObject({ showDiscard: true, saveDisabled: false });
    expect(s.reason).toBeUndefined();
  });
  it("disables both while saving", () => {
    const s = barState({ ...base, dirty: true, saving: true });
    expect(s.saveDisabled).toBe(true);
    expect(s.discardDisabled).toBe(true);
  });
  it("gives a reason when blocked", () => {
    const s = barState({ ...base, dirty: true, blocked: true });
    expect(s.saveDisabled).toBe(true);
    expect(s.reason).toBeTruthy();
  });
  it("hides everything when read-only", () => {
    const s = barState({ ...base, dirty: true, readOnly: true });
    expect(s.showSave).toBe(false);
    expect(s.showDiscard).toBe(false);
  });
});

describe("resolveState", () => {
  it("is ready or read-only for a ready state", () => {
    expect(resolveState({ kind: "ready" }, false)).toBe("ready");
    expect(resolveState({ kind: "ready" }, true)).toBe("read-only");
  });
  it("lets a failed state win over read-only", () => {
    expect(resolveState({ kind: "error" }, true)).toBe("error");
  });
  it("orders forbidden > feature-off > not-found > error > loading", () => {
    const kinds = [
      "loading",
      "error",
      "not-found",
      "feature-off",
      "forbidden",
    ] as const;
    for (let i = kinds.length - 1; i > 0; i--) {
      const list = kinds.slice(0, i + 1).map((kind) => ({ kind }));
      expect(resolveState(list, false)).toBe(kinds[i]);
    }
  });
});

describe("shouldGuardLeave", () => {
  it("guards dirty or saving pages", () => {
    expect(shouldGuardLeave(true, false, false)).toBe(true);
    expect(shouldGuardLeave(false, true, false)).toBe(true);
  });
  it("lets a clean page leave", () => {
    expect(shouldGuardLeave(false, false, false)).toBe(false);
  });
  it("lets the post-save redirect pass", () => {
    expect(shouldGuardLeave(true, false, true)).toBe(false);
  });
});

describe("sectionOfField", () => {
  it("prefers the longest matching section id", () => {
    const nested = [
      { id: "details", label: "Details" },
      { id: "details-extra", label: "Extra" },
    ];
    expect(sectionOfField("details-extra-name", nested)).toBe("details-extra");
    expect(sectionOfField("details-name", nested)).toBe("details");
  });
  it("prefers an explicit field id over a prefix match", () => {
    const list = [
      { id: "details", label: "Details" },
      { id: "billing", label: "Billing", fieldIds: ["details-card"] },
    ];
    expect(sectionOfField("details-card", list)).toBe("billing");
  });
});
