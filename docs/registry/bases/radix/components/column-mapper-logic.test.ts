import { describe, expect, test } from "vitest";

import {
  analyzeMapping,
  autoMatch,
  type MapTarget,
} from "@/registry/bases/radix/components/column-mapper-logic";

const targets: MapTarget[] = [
  { key: "teamName", label: "Team name", required: true },
  { key: "captainEmail", label: "Captain email", required: true },
  { key: "tag", label: "Tag" },
];

describe("column mapper logic", () => {
  test("auto-matches by key or label, ignoring case and punctuation", () => {
    expect(autoMatch(["Team Name", "captain_email", "Notes"], targets)).toEqual(
      { "Team Name": "teamName", captain_email: "captainEmail", Notes: null },
    );
  });
  test("non-ASCII and blank headers do not auto-match wrongly", () => {
    const t: MapTarget[] = [
      { key: "name", label: "名前" },
      { key: "other", label: "???" },
    ];
    expect(autoMatch(["名前", "姓", "", "!!"], t)).toEqual({
      名前: "name",
      姓: null,
      "": null,
      "!!": null,
    });
  });
  test("a target is matched once", () => {
    expect(autoMatch(["tag", "TAG"], targets)).toEqual({
      tag: "tag",
      TAG: null,
    });
  });
  test("reports missing required and duplicate targets", () => {
    const r = analyzeMapping(
      [
        { source: "a", samples: [], target: "teamName" },
        { source: "b", samples: [], target: "teamName" },
        { source: "c", samples: [], target: null },
      ],
      targets,
    );
    expect(r.mapped).toBe(2);
    expect(r.skipped).toBe(1);
    expect(r.missingRequired.map((t) => t.key)).toEqual(["captainEmail"]);
    expect(r.duplicates).toEqual({ teamName: ["a", "b"] });
    expect(r.ready).toBe(false);
  });
  test("a target that takes many columns is never matched twice", () => {
    const r = analyzeMapping(
      [
        { source: "a", samples: [], target: "teamName" },
        { source: "b", samples: [], target: "captainEmail" },
        { source: "region", samples: [], target: "custom:text" },
        { source: "country", samples: [], target: "custom:text" },
      ],
      [...targets, { key: "custom:text", label: "New field", many: true }],
    );
    expect(r.duplicates).toEqual({});
    expect(r.ready).toBe(true);
  });
  test("ready when required are mapped once", () => {
    expect(
      analyzeMapping(
        [
          { source: "a", samples: [], target: "teamName" },
          { source: "b", samples: [], target: "captainEmail" },
        ],
        targets,
      ).ready,
    ).toBe(true);
  });
});
