import { describe, expect, test } from "vitest";

import {
  minutesOf,
  segmentKey,
  segmentsOf,
} from "@/registry/bases/radix/components/time-segments-logic";

const type = (kind: "hour" | "minute", keys: string, hour12 = true) => {
  let s = { value: null as number | null, typed: "" };
  let advance = false;
  for (const key of keys) {
    const r = segmentKey(kind, s, key, hour12);
    if (!r) continue;
    s = r;
    advance = r.advance;
  }
  return { value: s.value, advance };
};

describe("typing a time segment", () => {
  test("an hour from 2 to 9 is done after one digit", () => {
    expect(type("hour", "3")).toEqual({ value: 3, advance: true });
  });
  test("1 waits for a second digit: 10, 11, 12", () => {
    expect(type("hour", "1")).toEqual({ value: 1, advance: false });
    expect(type("hour", "12")).toEqual({ value: 12, advance: true });
  });
  test("a 24-hour hour waits after 0, 1 and 2", () => {
    expect(type("hour", "2", false)).toEqual({ value: 2, advance: false });
    expect(type("hour", "23", false)).toEqual({ value: 23, advance: true });
    expect(type("hour", "5", false)).toEqual({ value: 5, advance: true });
  });
  test("any minute, two digits", () => {
    expect(type("minute", "13")).toEqual({ value: 13, advance: true });
    expect(type("minute", "07")).toEqual({ value: 7, advance: true });
  });
  test("a first minute digit over 5 is the whole minute", () => {
    expect(type("minute", "7")).toEqual({ value: 7, advance: true });
  });
  test("arrows step and wrap", () => {
    expect(
      segmentKey("hour", { value: 12, typed: "" }, "ArrowUp", true)?.value,
    ).toBe(1);
    expect(
      segmentKey("minute", { value: 0, typed: "" }, "ArrowDown", true)?.value,
    ).toBe(59);
    expect(
      segmentKey("minute", { value: null, typed: "" }, "ArrowUp", true)?.value,
    ).toBe(0);
  });
  test("Backspace clears the segment", () => {
    expect(
      segmentKey("minute", { value: 30, typed: "" }, "Backspace", true)?.value,
    ).toBeNull();
  });
  test("other keys are not handled", () => {
    expect(
      segmentKey("minute", { value: 30, typed: "" }, "x", true),
    ).toBeNull();
  });
});

describe("segments and minutes after midnight", () => {
  test("3:13 PM", () => {
    expect(minutesOf({ hour: 3, minute: 13, pm: true }, true)).toBe(
      15 * 60 + 13,
    );
    expect(segmentsOf(15 * 60 + 13, true)).toEqual({
      hour: 3,
      minute: 13,
      pm: true,
    });
  });
  test("12 AM is midnight and 12 PM is noon", () => {
    expect(minutesOf({ hour: 12, minute: 0, pm: false }, true)).toBe(0);
    expect(minutesOf({ hour: 12, minute: 0, pm: true }, true)).toBe(12 * 60);
    expect(segmentsOf(0, true).hour).toBe(12);
  });
  test("24-hour", () => {
    expect(minutesOf({ hour: 17, minute: 40, pm: false }, false)).toBe(
      17 * 60 + 40,
    );
  });
  test("not a time until hour and minute are both set", () => {
    expect(minutesOf({ hour: 3, minute: null, pm: true }, true)).toBeNull();
  });
});
