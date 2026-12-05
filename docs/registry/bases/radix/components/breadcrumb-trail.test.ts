import { describe, expect, test } from "vitest";

import { collapseCrumbs } from "@/registry/bases/radix/components/breadcrumb-trail-logic";

const mk = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ label: `c${i}`, href: `/${i}` }));

describe("collapseCrumbs", () => {
  test("short trail unchanged, last is current", () => {
    const slots = collapseCrumbs(mk(3), 4);
    expect(slots).toHaveLength(3);
    expect(slots.map((s) => s.kind === "crumb" && s.current)).toEqual([
      false,
      false,
      true,
    ]);
  });
  test("collapses the middle", () => {
    const slots = collapseCrumbs(mk(6), 4);
    expect(
      slots.map((s) => (s.kind === "crumb" ? s.crumb.label : "…")),
    ).toEqual(["c0", "…", "c3", "c4", "c5"]);
    const collapsed = slots.find((s) => s.kind === "collapsed");
    expect(
      collapsed?.kind === "collapsed" && collapsed.hidden.map((c) => c.label),
    ).toEqual(["c1", "c2"]);
  });
  test("max below 2 is clamped", () => {
    const slots = collapseCrumbs(mk(5), 0);
    expect(slots.map((s) => s.kind)).toEqual(["crumb", "collapsed", "crumb"]);
  });
});
