import { describe, expect, test } from "vitest";

import {
  isNearBottom,
  layoutTimeline,
  RUN_GAP_MS,
} from "@/registry/bases/radix/components/chat-timeline-logic";

const ev = (id: string, user: string, ts: number, kind = "text") => ({
  id,
  ts,
  kind,
  sender: { userId: user },
});

describe("layoutTimeline", () => {
  const t0 = new Date(2026, 11, 3, 10, 0).getTime();
  test("one day chip, then runs by sender within 5 minutes", () => {
    const out = layoutTimeline([
      ev("a", "u1", t0),
      ev("b", "u1", t0 + 60_000),
      ev("c", "u2", t0 + 120_000),
      ev("d", "u2", t0 + 120_000 + RUN_GAP_MS + 1),
    ]);
    expect(out.map((e) => e.type)).toEqual([
      "day",
      "message",
      "message",
      "message",
      "message",
    ]);
    const edges = out.flatMap((e) =>
      e.type === "message" ? [[e.key, e.runStart, e.runEnd]] : [],
    );
    expect(edges).toEqual([
      ["a", true, false],
      ["b", false, true],
      ["c", true, true],
      ["d", true, true],
    ]);
  });
  test("a new day starts a chip and a run; notices stand alone", () => {
    const out = layoutTimeline([
      ev("a", "u1", t0),
      ev("n", "u1", t0 + 1000, "notice"),
      ev("b", "u1", t0 + 24 * 60 * 60_000),
    ]);
    expect(out.filter((e) => e.type === "day")).toHaveLength(2);
    expect(
      out.flatMap((e) => (e.type === "message" && e.runStart ? [e.key] : [])),
    ).toEqual(["a", "n", "b"]);
  });
});

test("isNearBottom", () => {
  expect(
    isNearBottom({ scrollTop: 900, scrollHeight: 1000, clientHeight: 50 }),
  ).toBe(true);
  expect(
    isNearBottom({ scrollTop: 0, scrollHeight: 1000, clientHeight: 50 }),
  ).toBe(false);
});
