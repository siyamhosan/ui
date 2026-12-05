import { describe, expect, test } from "vitest";

import {
  columnMatchState,
  rowTone,
} from "@/registry/bases/radix/components/column-match-table-logic";

describe("columnMatchState", () => {
  test("a field matched by two columns is an error", () => {
    expect(
      columnMatchState(
        { target: "team", autoMatched: true },
        { team: ["a", "b"] },
      ).kind,
    ).toBe("duplicate");
  });
  test("an automatic match uses the given word", () => {
    expect(columnMatchState({ target: "team", autoMatched: true }, {})).toEqual(
      {
        kind: "auto",
        label: "Name match",
        tone: "success",
      },
    );
    expect(
      columnMatchState({ target: "team", autoMatched: true }, {}, "Remembered")
        .label,
    ).toBe("Remembered");
  });
  test("a picked match and a left-out column", () => {
    expect(columnMatchState({ target: "team" }, {}).kind).toBe("chosen");
    expect(columnMatchState({ target: null }, {}).kind).toBe("skipped");
  });
  test("a column that repeats a mapped block reads as a repeat", () => {
    expect(
      columnMatchState({ target: null, repeatOf: "Player 2 · Full name" }, {}),
    ).toEqual({ kind: "repeat", label: "Repeats", tone: "info" });
  });
  test("a column flagged for attention says so, above any other state", () => {
    expect(
      columnMatchState(
        { target: "team", autoMatched: true, attention: "Renamed" },
        {},
      ),
    ).toEqual({ kind: "attention", label: "Renamed", tone: "warning" });
  });
});

test("a mapped row is green, a repeat blue, a look amber, twice red, left out plain", () => {
  expect(rowTone("auto")).toBe("success");
  expect(rowTone("chosen")).toBe("success");
  expect(rowTone("repeat")).toBe("info");
  expect(rowTone("attention")).toBe("warning");
  expect(rowTone("duplicate")).toBe("error");
  expect(rowTone("skipped")).toBeNull();
});

test("a column left out on purpose reads Ignored, before anything else", () => {
  expect(
    columnMatchState({ target: null, ignored: true, attention: "Changed" }, {}),
  ).toEqual({ kind: "ignored", label: "Ignored", tone: "neutral" });
  expect(rowTone("ignored")).toBeNull();
});
