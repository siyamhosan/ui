import { describe, expect, test } from "vitest";

import {
  type ColumnChoice,
  pickColumns,
  shownColumns,
  storedChoice,
  toggledColumns,
} from "@/registry/bases/radix/components/column-picker-logic";

const CHOICES: ColumnChoice[] = [
  { key: "name", label: "Team", locked: true },
  { key: "status", label: "Status" },
  { key: "email", label: "Email" },
  { key: "whatsapp", label: "WhatsApp", hidden: true },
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
    const stored = storedChoice(CHOICES, new Set(["whatsapp"]));
    const back = JSON.parse(JSON.stringify(stored));
    expect([...shownColumns(CHOICES, back)]).toEqual(["name", "whatsapp"]);
  });

  test("a column added after the choice was stored uses its default", () => {
    const stored = storedChoice(CHOICES.slice(0, 3), new Set(["name"]));
    expect(shownColumns(CHOICES, stored).has("whatsapp")).toBe(false);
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
    expect(toggledColumns(CHOICES, shown, "whatsapp").has("whatsapp")).toBe(
      true,
    );
    expect(toggledColumns(CHOICES, shown, "name").has("name")).toBe(true);
  });

  test("the table gets the shown columns in their own order", () => {
    const columns = [{ key: "name" }, { key: "status" }, { key: "whatsapp" }];
    expect(
      pickColumns(columns, new Set(["whatsapp", "name"])).map((c) => c.key),
    ).toEqual(["name", "whatsapp"]);
  });
});
