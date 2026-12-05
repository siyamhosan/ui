import { describe, expect, test } from "vitest";

import type { Release } from "@/registry/bases/radix/components/release-feed-logic";

import {
  compareVersions,
  releaseMarker,
  sortReleases,
  typeCounts,
} from "@/registry/bases/radix/components/release-list-logic";

const r = (version: string, over: Partial<Release> = {}): Release => ({
  version,
  items: [],
  ...over,
});

describe("compareVersions", () => {
  test("compares numerically, not lexically", () => {
    expect(compareVersions("0.10.0", "0.9.0")).toBeGreaterThan(0);
    expect(compareVersions("1.0.0", "1.0.0")).toBe(0);
    expect(compareVersions("1.2", "1.2.1")).toBeLessThan(0);
  });
  test("pre-release sorts before release", () => {
    expect(compareVersions("1.0.0-rc.1", "1.0.0")).toBeLessThan(0);
  });
});

describe("compareVersions: SemVer 2.0 section 11", () => {
  test("the spec's ordering chain", () => {
    const chain = [
      "1.0.0-alpha",
      "1.0.0-alpha.1",
      "1.0.0-alpha.beta",
      "1.0.0-beta",
      "1.0.0-beta.2",
      "1.0.0-beta.11",
      "1.0.0-rc.1",
      "1.0.0",
    ];
    for (let i = 0; i < chain.length - 1; i++) {
      expect(
        compareVersions(chain[i] as string, chain[i + 1] as string),
      ).toBeLessThan(0);
      expect(
        compareVersions(chain[i + 1] as string, chain[i] as string),
      ).toBeGreaterThan(0);
    }
  });
  test("numeric identifiers compare as numbers", () => {
    expect(compareVersions("1.0.0-rc.10", "1.0.0-rc.2")).toBeGreaterThan(0);
  });
  test("everything after the first hyphen is the pre-release", () => {
    expect(compareVersions("1.0.0-rc-1.2", "1.0.0-rc-1.10")).toBeLessThan(0);
    expect(compareVersions("1.0.0-rc-1", "1.0.0-rc-2")).toBeLessThan(0);
  });
  test("a longer set wins when the leading identifiers are equal", () => {
    expect(compareVersions("1.0.0-alpha.1", "1.0.0-alpha")).toBeGreaterThan(0);
  });
  test("numbers sort below text", () => {
    expect(compareVersions("1.0.0-1", "1.0.0-a")).toBeLessThan(0);
  });
  test("build metadata is ignored", () => {
    expect(compareVersions("1.0.0+build.5", "1.0.0+build.9")).toBe(0);
    expect(compareVersions("1.0.0-rc.1+x", "1.0.0-rc.1")).toBe(0);
    expect(compareVersions("1.0.1+a", "1.0.0+z")).toBeGreaterThan(0);
  });
  test("huge numbers keep their precision", () => {
    expect(
      compareVersions("1.9007199254740993.0", "1.9007199254740992.0"),
    ).toBeGreaterThan(0);
  });
});

describe("sortReleases", () => {
  test("pending first then newest", () => {
    const out = sortReleases([
      r("0.9.0"),
      r("0.41.0"),
      r("0.42.0", { pending: true }),
      r("0.10.0"),
    ]);
    expect(out.map((x) => x.version)).toEqual([
      "0.42.0",
      "0.41.0",
      "0.10.0",
      "0.9.0",
    ]);
  });
});

describe("releaseMarker", () => {
  test("pending wins, then current, else previous", () => {
    expect(releaseMarker(r("1.0.0", { pending: true }), "1.0.0")).toBe(
      "pending",
    );
    expect(releaseMarker(r("1.0.0"), "1.0.0")).toBe("current");
    expect(releaseMarker(r("0.9.0"), "1.0.0")).toBe("previous");
    expect(releaseMarker(r("0.9.0"), undefined)).toBe("previous");
  });
});

describe("typeCounts", () => {
  test("counts in display order, omits zeros", () => {
    const rel = r("1.0.0", {
      items: [
        { id: "1", type: "fix", title: "a" },
        { id: "2", type: "feature", title: "b" },
        { id: "3", type: "fix", title: "c" },
      ],
    });
    expect(typeCounts(rel).map((c) => [c.type, c.count])).toEqual([
      ["feature", 1],
      ["fix", 2],
    ]);
  });
});

import { shortChecksum } from "@/registry/bases/radix/components/release-list-logic";

test("shortChecksum keeps the algorithm and trims the hash", () => {
  expect(shortChecksum("sha256:0123456789abcdef0123")).toBe(
    "sha256:0123456789ab…",
  );
  expect(shortChecksum("abc")).toBe("abc");
  expect(shortChecksum("sha256:abc")).toBe("sha256:abc");
});
