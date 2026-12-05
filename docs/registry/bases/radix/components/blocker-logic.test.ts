import { describe, expect, test } from "vitest";

import {
  type Blocker,
  blockerLine,
  firstJump,
  reasonText,
  toBlockers,
} from "@/registry/bases/radix/components/blocker-logic";

describe("blockerLine names the section, the field and what is needed", () => {
  test("section, field and message read as one sentence", () => {
    expect(
      blockerLine({
        section: "Registration",
        field: "Closes",
        message: "Set when registration closes.",
      }),
    ).toBe("Registration › Closes: set when registration closes.");
  });

  test("a field alone leads the line", () => {
    expect(
      blockerLine({
        field: "Registration window",
        message: "Set when registration closes",
      }),
    ).toBe("Registration window: set when registration closes.");
  });

  test("a message alone stays as written, ended with a full stop", () => {
    expect(blockerLine({ message: "Add at least one Phase" })).toBe(
      "Add at least one Phase.",
    );
    expect(blockerLine({ message: "Pick a team?" })).toBe("Pick a team?");
  });

  test("follows a field label in lower case", () => {
    expect(blockerLine({ field: "Name", message: "Add a name." })).toBe(
      "Name: add a name.",
    );
  });
});

describe("toBlockers accepts every shape a reason comes in", () => {
  test("a plain sentence is one blocker", () => {
    expect(toBlockers("Pick a team first.")).toEqual([
      { message: "Pick a team first." },
    ]);
  });

  test("nothing, null and an empty string are no blockers", () => {
    expect(toBlockers(undefined)).toEqual([]);
    expect(toBlockers(null)).toEqual([]);
    expect(toBlockers("")).toEqual([]);
  });

  test("one blocker and a list pass through", () => {
    const b: Blocker = { field: "Name", message: "Add a name." };
    expect(toBlockers(b)).toEqual([b]);
    expect(toBlockers([b, b])).toHaveLength(2);
  });
});

describe("reasonText", () => {
  test("joins the lines of every blocker", () => {
    expect(
      reasonText([
        { field: "Name", message: "Add a name." },
        { message: "Pick a team." },
      ]),
    ).toBe("Name: add a name. Pick a team.");
  });

  test("is undefined when there is no reason", () => {
    expect(reasonText(undefined)).toBeUndefined();
    expect(reasonText([])).toBeUndefined();
  });
});

describe("firstJump", () => {
  test("is the first blocker that can be jumped to", () => {
    const a: Blocker = { message: "a" };
    const b: Blocker = { message: "b", focusId: "x" };
    const c: Blocker = { message: "c", onGo: () => undefined };
    expect(firstJump([a, b, c])).toBe(b);
    expect(firstJump([a, c])).toBe(c);
    expect(firstJump([a])).toBeUndefined();
  });
});
