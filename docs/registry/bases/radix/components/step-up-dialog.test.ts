import { describe, expect, it } from "vitest";

import {
  attemptsLabel,
  canSubmit,
  initialState,
  lockRemaining,
  reduceResult,
  shouldClearSecret,
} from "@/registry/bases/radix/components/step-up-dialog-logic";

describe("attemptsLabel", () => {
  it("pluralises", () => {
    expect(attemptsLabel(3)).toBe("3 attempts left");
    expect(attemptsLabel(1)).toBe("1 attempt left");
    expect(attemptsLabel(0)).toBe("No attempts left");
    expect(attemptsLabel(undefined)).toBeNull();
  });
});

describe("canSubmit", () => {
  const base = {
    secret: "",
    kind: "password",
    pending: false,
    locked: false,
  } as const;
  it("needs a password", () => {
    expect(canSubmit(base)).toBe(false);
    expect(canSubmit({ ...base, secret: "x" })).toBe(true);
  });
  it("needs the full length for a pin or code", () => {
    expect(canSubmit({ ...base, kind: "pin", secret: "123" })).toBe(false);
    expect(canSubmit({ ...base, kind: "pin", secret: "1234" })).toBe(true);
    expect(canSubmit({ ...base, kind: "pin", length: 6, secret: "1234" })).toBe(
      false,
    );
    expect(canSubmit({ ...base, kind: "otp", secret: "123456" })).toBe(true);
  });
  it("blocks while pending or locked", () => {
    expect(canSubmit({ ...base, secret: "x", pending: true })).toBe(false);
    expect(canSubmit({ ...base, secret: "x", locked: true })).toBe(false);
  });
});

describe("reduceResult", () => {
  it("counts down after a wrong secret and flags the field", () => {
    const next = reduceResult(
      initialState(3),
      { ok: false, reason: "wrong-secret" },
      "PIN",
    );
    expect(next.attemptsLeft).toBe(2);
    expect(next.fieldError).toBe("Incorrect PIN");
    expect(next.banner).toBeNull();
  });
  it("prefers the count the server sends and never goes below zero", () => {
    expect(
      reduceResult(initialState(3), {
        ok: false,
        reason: "wrong-secret",
        attemptsLeft: 1,
      }).attemptsLeft,
    ).toBe(1);
    expect(
      reduceResult(initialState(0), { ok: false, reason: "wrong-secret" })
        .attemptsLeft,
    ).toBe(0);
  });
  it("leaves attempts unknown when nothing is tracked", () => {
    expect(
      reduceResult(initialState(), { ok: false, reason: "wrong-secret" })
        .attemptsLeft,
    ).toBeUndefined();
  });
  it("locks with an end time", () => {
    const until = new Date(1000);
    const next = reduceResult(initialState(1), {
      ok: false,
      reason: "locked",
      until,
    });
    expect(next).toMatchObject({ locked: true, until, fieldError: null });
  });
  it("keeps server errors off the field", () => {
    const next = reduceResult(initialState(), {
      ok: false,
      reason: "error",
      message: "Try later",
    });
    expect(next).toMatchObject({
      banner: "Try later",
      fieldError: null,
      locked: false,
    });
  });
  it("marks success as done", () => {
    expect(reduceResult(initialState(3), { ok: true }).done).toBe(true);
  });
});

describe("shouldClearSecret", () => {
  it("clears on ok and wrong-secret only", () => {
    expect(shouldClearSecret({ ok: true })).toBe(true);
    expect(shouldClearSecret({ ok: false, reason: "wrong-secret" })).toBe(true);
    expect(
      shouldClearSecret({ ok: false, reason: "error", message: "x" }),
    ).toBe(false);
    expect(shouldClearSecret({ ok: false, reason: "locked" })).toBe(false);
  });
});

describe("lockRemaining", () => {
  const now = 1_000_000;
  it("rounds up", () => {
    expect(lockRemaining(new Date(now + 45_000), now)).toBe("45 s");
    expect(lockRemaining(new Date(now + 44_100), now)).toBe("45 s");
    expect(lockRemaining(new Date(now + 4 * 60_000), now)).toBe("4 min");
    expect(lockRemaining(new Date(now + 61_000), now)).toBe("2 min");
  });
  it("is null once past", () => {
    expect(lockRemaining(new Date(now), now)).toBeNull();
    expect(lockRemaining(new Date(now - 5), now)).toBeNull();
  });
});
