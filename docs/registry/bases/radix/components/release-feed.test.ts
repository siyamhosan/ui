import { expect, test } from "vitest";

import {
  filterReleases,
  type Release,
  splitFixes,
} from "@/registry/bases/radix/components/release-feed-logic";

const releases: Release[] = [
  {
    version: "0.9.0",
    items: [
      { id: "1", type: "feature", title: "Bracket export" },
      { id: "2", type: "fix", title: "Fix seeding crash", body: "bracket" },
    ],
  },
  {
    version: "0.8.1",
    items: [{ id: "3", type: "fix", title: "Fix timezone" }],
  },
];

test("no filters keeps everything", () => {
  expect(filterReleases(releases, { q: "", types: [] })).toHaveLength(2);
});

test("type filter drops releases that end up empty", () => {
  const r = filterReleases(releases, { q: "", types: ["feature"] });
  expect(r.map((x) => x.version)).toEqual(["0.9.0"]);
  expect(r[0]?.items).toHaveLength(1);
});

test("text matches title, body and version", () => {
  expect(
    filterReleases(releases, { q: "BRACKET", types: [] })[0]?.items,
  ).toHaveLength(2);
  expect(filterReleases(releases, { q: "0.8", types: [] })[0]?.version).toBe(
    "0.8.1",
  );
  expect(filterReleases(releases, { q: "zzz", types: [] })).toEqual([]);
});

test("splitFixes", () => {
  const s = splitFixes(releases[0]?.items ?? []);
  expect(s.headline).toHaveLength(1);
  expect(s.fixes).toHaveLength(1);
});

test("untyped changes are kept without a filter and dropped by a type filter", () => {
  const r: Release[] = [
    {
      version: "1.0.0",
      items: [
        { id: "a", title: "Rewrote the importer" },
        { id: "b", type: "fix", title: "Fix" },
      ],
    },
  ];
  expect(filterReleases(r, { q: "", types: [] })[0]?.items).toHaveLength(2);
  expect(filterReleases(r, { q: "", types: ["fix"] })[0]?.items).toHaveLength(
    1,
  );
  expect(splitFixes(r[0]?.items ?? []).headline).toHaveLength(1);
});

test("a release with only a title and description (the API's notes) shows and searches by its words", () => {
  const notes: Release[] = [
    {
      version: "0.28.0",
      title: "Connect the admin console",
      description: "Real sign-in and every section on the API.",
      items: [],
    },
  ];
  expect(filterReleases(notes, { q: "", types: [] })).toHaveLength(1);
  expect(filterReleases(notes, { q: "sign-in", types: [] })).toHaveLength(1);
  expect(filterReleases(notes, { q: "0.28", types: [] })).toHaveLength(1);
  expect(filterReleases(notes, { q: "bracket", types: [] })).toEqual([]);
  // It has no kind, so a kind filter leaves it out.
  expect(filterReleases(notes, { q: "", types: ["fix"] })).toEqual([]);
});
