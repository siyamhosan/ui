import { describe, expect, test } from "vitest";

import {
  createRunGate,
  errorMessage,
  INITIAL_FLOW,
  reduceFlow,
  showsOutcome,
} from "@/registry/bases/radix/components/outcome-flow-logic";

const pending = reduceFlow(INITIAL_FLOW, { type: "submit" });

describe("reduceFlow", () => {
  test("submit moves idle to pending and clears the message", () => {
    expect(
      reduceFlow({ phase: "idle", message: "old" }, { type: "submit" }),
    ).toEqual({ phase: "pending", message: null });
  });

  test("a second submit while pending or after success is ignored", () => {
    expect(reduceFlow(pending, { type: "submit" })).toBe(pending);
    const done = { phase: "success", message: null } as const;
    expect(reduceFlow(done, { type: "submit" })).toBe(done);
  });

  test("a failure screen can be retried straight away", () => {
    const failed = { phase: "failure", message: "x" } as const;
    expect(reduceFlow(failed, { type: "submit" }).phase).toBe("pending");
  });

  test("resolve shows success only when an outcome screen is wanted", () => {
    expect(reduceFlow(pending, { type: "resolve", outcome: true }).phase).toBe(
      "success",
    );
    expect(reduceFlow(pending, { type: "resolve", outcome: false })).toEqual(
      INITIAL_FLOW,
    );
  });

  test("reject goes to failure or back to idle with the message", () => {
    expect(
      reduceFlow(pending, { type: "reject", message: "no", outcome: true }),
    ).toEqual({ phase: "failure", message: "no" });
    expect(
      reduceFlow(pending, { type: "reject", message: "no", outcome: false }),
    ).toEqual({ phase: "idle", message: "no" });
  });

  test("results are ignored unless a request is pending", () => {
    expect(reduceFlow(INITIAL_FLOW, { type: "resolve", outcome: true })).toBe(
      INITIAL_FLOW,
    );
    expect(
      reduceFlow(INITIAL_FLOW, { type: "reject", message: "x", outcome: true }),
    ).toBe(INITIAL_FLOW);
  });

  test("dismiss leaves a failure but never interrupts pending or success", () => {
    expect(
      reduceFlow({ phase: "failure", message: "x" }, { type: "dismiss" }),
    ).toEqual(INITIAL_FLOW);
    expect(reduceFlow(pending, { type: "dismiss" })).toBe(pending);
    const done = { phase: "success", message: null } as const;
    expect(reduceFlow(done, { type: "dismiss" })).toBe(done);
  });

  test("reset always returns to idle", () => {
    expect(
      reduceFlow({ phase: "success", message: null }, { type: "reset" }),
    ).toEqual(INITIAL_FLOW);
  });
});

test("showsOutcome", () => {
  expect(showsOutcome("success")).toBe(true);
  expect(showsOutcome("failure")).toBe(true);
  expect(showsOutcome("idle")).toBe(false);
  expect(showsOutcome("pending")).toBe(false);
});

test("errorMessage falls back for non-errors and empty messages", () => {
  expect(errorMessage(new Error("boom"))).toBe("boom");
  expect(errorMessage(new Error(""))).toBe("Something went wrong.");
  expect(errorMessage("x", "fb")).toBe("fb");
});

describe("createRunGate", () => {
  test("blocks a second run until the first finishes", () => {
    const g = createRunGate();
    const a = g.start();
    expect(a).not.toBeNull();
    expect(g.start()).toBeNull();
    g.finish(a as number);
    expect(g.start()).not.toBeNull();
  });

  test("reset frees the gate and makes the old run stale", () => {
    const g = createRunGate();
    const old = g.start() as number;
    g.reset();
    expect(g.isCurrent(old)).toBe(false);
    const next = g.start();
    expect(next).not.toBeNull();
    expect(g.isCurrent(next as number)).toBe(true);
    // The stale run settling late must not free the new run.
    g.finish(old);
    expect(g.start()).toBeNull();
  });
});
