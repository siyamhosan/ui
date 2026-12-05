import { describe, expect, test } from "vitest";

import {
  actionAvailability,
  actionDialog,
  decidedLabel,
  decisionAvailability,
  defaultActions,
  type ReviewAction,
  type ReviewIssue,
  reviewShortcut,
  shortcutMap,
} from "@/registry/bases/radix/components/review-decision-logic";

const blocking: ReviewIssue = { id: "1", label: "x", severity: "blocking" };
const warn: ReviewIssue = { id: "2", label: "y", severity: "warning" };

describe("decisionAvailability", () => {
  test("blocking issues disable approve only", () => {
    const a = decisionAvailability({
      issues: [blocking, warn],
      decided: false,
      busy: false,
    });
    expect(a.approve.enabled).toBe(false);
    expect(a.approve.reason).toContain("1 blocking issue");
    expect(a.reject.enabled).toBe(true);
  });
  test("warnings alone do not block", () => {
    expect(
      decisionAvailability({ issues: [warn], decided: false, busy: false })
        .approve.enabled,
    ).toBe(true);
  });
  test("busy and decided disable", () => {
    expect(
      decisionAvailability({ issues: [], decided: false, busy: true }).reject
        .enabled,
    ).toBe(false);
    expect(
      decisionAvailability({ issues: [], decided: true, busy: false }).approve
        .enabled,
    ).toBe(false);
  });
});

describe("reviewShortcut", () => {
  const base = { metaKey: false, ctrlKey: false, altKey: false };
  test("maps keys", () => {
    expect(reviewShortcut({ ...base, key: "a" })).toBe("approve");
    expect(reviewShortcut({ ...base, key: "J" })).toBe("next");
  });
  test("a held decision key does not repeat; navigation may", () => {
    expect(reviewShortcut({ ...base, key: "a", repeat: true })).toBeNull();
    expect(reviewShortcut({ ...base, key: "j", repeat: true })).toBe("next");
  });
  test("ignores typing and modifiers", () => {
    expect(
      reviewShortcut({ ...base, key: "a", targetTag: "TEXTAREA" }),
    ).toBeNull();
    expect(
      reviewShortcut({ ...base, key: "a", isContentEditable: true }),
    ).toBeNull();
    expect(reviewShortcut({ ...base, key: "r", metaKey: true })).toBeNull();
    expect(reviewShortcut({ ...base, key: "z" })).toBeNull();
  });
});

const registration: ReviewAction[] = [
  { id: "approve", label: "Approve", blockedByIssues: true },
  { id: "pending", label: "Mark pending", variant: "outline" },
  {
    id: "request",
    label: "Request action",
    requiresReason: { minLength: 3 },
    shortcut: "Q",
  },
  {
    id: "lock",
    label: "Lock",
    confirm: { title: "Lock this registration?" },
    group: "more",
  },
  {
    id: "restore",
    label: "Restore",
    disabledReason: "Only rejected registrations can be restored.",
  },
];

describe("actionAvailability", () => {
  test("blocking issues disable only blockedByIssues actions", () => {
    const a = actionAvailability({
      actions: registration,
      issues: [blocking, blocking],
      decided: false,
      busy: false,
    });
    expect(a.approve!.enabled).toBe(false);
    expect(a.approve!.reason).toContain("2 blocking issues");
    expect(a.pending!.enabled).toBe(true);
    expect(a.lock!.enabled).toBe(true);
  });
  test("an action's own disabledReason wins over open state", () => {
    const a = actionAvailability({
      actions: registration,
      issues: [],
      decided: false,
      busy: false,
    });
    expect(a.restore).toEqual({
      enabled: false,
      reason: "Only rejected registrations can be restored.",
    });
  });
  test("busy and decided disable everything", () => {
    const busy = actionAvailability({
      actions: registration,
      issues: [],
      decided: false,
      busy: true,
    });
    expect(busy.pending!.enabled).toBe(false);
    const done = actionAvailability({
      actions: registration,
      issues: [],
      decided: true,
      busy: false,
    });
    expect(Object.values(done).every((x) => !x.enabled)).toBe(true);
  });
  test("matches the three-decision behaviour for the defaults", () => {
    const issues = [blocking, warn];
    const old = decisionAvailability({ issues, decided: false, busy: false });
    const next = actionAvailability({
      actions: defaultActions(),
      issues,
      decided: false,
      busy: false,
    });
    expect(next).toEqual(old);
  });
});

describe("actionDialog", () => {
  test("reason beats confirm; neither runs at once", () => {
    expect(actionDialog(registration[2] as ReviewAction)).toBe("reason");
    expect(actionDialog(registration[3] as ReviewAction)).toBe("confirm");
    expect(actionDialog(registration[0] as ReviewAction)).toBeNull();
    expect(actionDialog({ id: "x", label: "X", requiresReason: true })).toBe(
      "reason",
    );
  });
  test("default actions ask for a reason on reject and request changes", () => {
    const d = Object.fromEntries(defaultActions().map((a) => [a.id, a]));
    expect(actionDialog(d.reject as ReviewAction)).toBe("reason");
    expect(actionDialog(d.approve as ReviewAction)).toBeNull();
    const only = defaultActions(["approve"]);
    expect(actionDialog(only[0] as ReviewAction)).toBe("reason");
    expect(actionDialog(only[2] as ReviewAction)).toBeNull();
  });
});

describe("custom shortcuts and labels", () => {
  test("shortcutMap skips J and K and duplicates", () => {
    expect(
      shortcutMap([
        { id: "a", label: "A", shortcut: "Q" },
        { id: "b", label: "B", shortcut: "q" },
        { id: "c", label: "C", shortcut: "j" },
      ]),
    ).toEqual({ q: "a" });
  });
  test("reviewShortcut uses the supplied map and keeps J/K", () => {
    const base = { metaKey: false, ctrlKey: false, altKey: false };
    const map = shortcutMap(registration);
    expect(reviewShortcut({ ...base, key: "q" }, map)).toBe("request");
    expect(reviewShortcut({ ...base, key: "a" }, map)).toBeNull();
    expect(reviewShortcut({ ...base, key: "k" }, map)).toBe("prev");
  });
  test("decidedLabel prefers pastTense, then label, then id", () => {
    expect(decidedLabel(defaultActions(), "reject")).toBe("Rejected");
    expect(decidedLabel(registration, "lock")).toBe("Lock");
    expect(decidedLabel(registration, "gone")).toBe("gone");
  });
});
