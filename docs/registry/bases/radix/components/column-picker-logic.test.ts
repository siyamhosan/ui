import { describe, expect, test } from "vitest";

import {
  type ColumnChoice,
  pickColumns,
  shownColumns,
  storedChoice,
  toggledColumns,
} from "@/registry/bases/radix/components/column-picker-logic";

const CHOICES: ColumnChoice[] = [
  { key: "name", label: "Name", locked: true },
  { key: "status", label: "Status" },
  { key: "email", label: "Email" },
  { key: "chat", label: "Chat", hidden: true },
];

describe("column picker", () => {
  test("nothing stored: every column but the ones hidden by default", () => {
    expect([...shownColumns(CHOICES, null)]).toEqual([
      "name",
      "status",
      "email",
    ]);
  });

  test("a stored choice comes back, and a locked column always shows", () => {
    const stored = storedChoice(CHOICES, new Set(["chat"]));
    const back = JSON.parse(JSON.stringify(stored));
    expect([...shownColumns(CHOICES, back)]).toEqual(["name", "chat"]);
  });

  test("a column added after the choice was stored uses its default", () => {
    const stored = storedChoice(CHOICES.slice(0, 3), new Set(["name"]));
    expect(shownColumns(CHOICES, stored).has("chat")).toBe(false);
    const more = [...CHOICES, { key: "phase", label: "Phase" }];
    expect(shownColumns(more, stored).has("phase")).toBe(true);
    expect(shownColumns(more, stored).has("status")).toBe(false);
  });

  test("anything that is not a stored choice is ignored", () => {
    expect(shownColumns(CHOICES, "x").size).toBe(3);
    expect(shownColumns(CHOICES, { shown: 1 }).size).toBe(3);
  });

  test("toggling flips one column; a locked one stays", () => {
    const shown = shownColumns(CHOICES, null);
    expect(toggledColumns(CHOICES, shown, "email").has("email")).toBe(false);
    expect(toggledColumns(CHOICES, shown, "chat").has("chat")).toBe(true);
    expect(toggledColumns(CHOICES, shown, "name").has("name")).toBe(true);
  });

  test("the table gets the shown columns in their own order", () => {
    const columns = [{ key: "name" }, { key: "status" }, { key: "chat" }];
    expect(
      pickColumns(columns, new Set(["chat", "name"])).map((c) => c.key),
    ).toEqual(["name", "chat"]);
  });
});
