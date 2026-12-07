import { describe, expect, it } from "vitest";

import {
  filterSections,
  guardNavigation,
  layoutColumns,
  mergeSectionStatus,
  resolveNav,
  resolveSettingsState,
  saveBarProps,
  widthRem,
} from "@/registry/bases/radix/components/settings-layout-logic";
import { CONTENT_WIDTH } from "@/registry/bases/radix/lib/layout-tokens";

const SECTIONS = [
  { id: "details", label: "Details" },
  { id: "visibility", label: "Visibility" },
  { id: "alerts", label: "Notifications" },
  { id: "danger", label: "Danger zone" },
];

describe("resolveSettingsState", () => {
  it("is ready when nothing is set", () => {
    expect(resolveSettingsState({})).toBe("ready");
  });
  it("puts forbidden above loading", () => {
    expect(resolveSettingsState({ forbidden: true, loading: true })).toBe(
      "forbidden",
    );
  });
  it("follows the full precedence", () => {
    expect(resolveSettingsState({ notFound: true, featureOff: true })).toBe(
      "not-found",
    );
    expect(resolveSettingsState({ featureOff: true, error: true })).toBe(
      "feature-off",
    );
    expect(resolveSettingsState({ error: true, loading: true })).toBe("error");
    expect(resolveSettingsState({ loading: true })).toBe("loading");
    expect(resolveSettingsState({ forbidden: true, notFound: true })).toBe(
      "forbidden",
    );
  });
});

describe("resolveNav", () => {
  it("defaults to index for more than three sections", () => {
    expect(resolveNav({ tabs: false, sectionCount: 4 })).toEqual({
      tabs: false,
      index: true,
    });
  });
  it("defaults to none for few sections without tabs", () => {
    expect(resolveNav({ tabs: false, sectionCount: 3 })).toEqual({
      tabs: false,
      index: false,
    });
  });
  it("uses tabs when only tabs are given", () => {
    expect(resolveNav({ tabs: true, sectionCount: 2 })).toEqual({
      tabs: true,
      index: false,
    });
  });
  it("shows both by default when tabs and a long form exist", () => {
    expect(resolveNav({ tabs: true, sectionCount: 6 })).toEqual({
      tabs: true,
      index: true,
    });
  });
  it("degrades both when an input is missing", () => {
    expect(resolveNav({ nav: "both", tabs: false, sectionCount: 5 })).toEqual({
      tabs: false,
      index: true,
    });
    expect(resolveNav({ nav: "both", tabs: true, sectionCount: 0 })).toEqual({
      tabs: true,
      index: false,
    });
  });
  it("drops the index with no sections", () => {
    expect(resolveNav({ nav: "index", tabs: true, sectionCount: 0 })).toEqual({
      tabs: false,
      index: false,
    });
  });
  it("honours none", () => {
    expect(resolveNav({ nav: "none", tabs: true, sectionCount: 9 })).toEqual({
      tabs: false,
      index: false,
    });
  });
});

describe("layoutColumns", () => {
  it("is one column without index and aside", () => {
    expect(layoutColumns({ index: false, aside: false, width: "form" })).toBe(
      "minmax(0,48rem)",
    );
  });
  it("adds the aside", () => {
    expect(layoutColumns({ index: false, aside: true, width: "form" })).toBe(
      "minmax(0,48rem) 20rem",
    );
  });
  it("adds both", () => {
    expect(layoutColumns({ index: true, aside: true, width: "default" })).toBe(
      "11rem minmax(0,72rem) 20rem",
    );
  });
  it("maps every width to a known token", () => {
    for (const w of ["narrow", "form", "default"] as const) {
      expect(CONTENT_WIDTH[w]).toMatch(/^max-w-/);
      expect(widthRem(w)).toMatch(/rem$/);
    }
  });
});

describe("filterSections", () => {
  it("returns all for an empty query", () => {
    const r = filterSections(SECTIONS, "  ");
    expect(r.noMatches).toBe(false);
    expect(r.items.every((i) => !i.hidden)).toBe(true);
  });
  it("matches without case or diacritics", () => {
    const r = filterSections(
      [
        { id: "a", label: "Café hours" },
        { id: "b", label: "Billing" },
      ],
      "CAFE",
    );
    expect(r.items.map((i) => Boolean(i.hidden))).toEqual([false, true]);
  });
  it("reports when nothing matches", () => {
    expect(filterSections(SECTIONS, "zzz").noMatches).toBe(true);
  });
  it("keeps a parent whose child matches", () => {
    const r = filterSections(
      [
        { id: "p", label: "Rules" },
        { id: "c", label: "Overdue reminder", level: 2 },
        { id: "o", label: "Other" },
      ],
      "overdue",
    );
    expect(r.items.map((i) => Boolean(i.hidden))).toEqual([false, false, true]);
  });
  it("keeps the children of a matching parent", () => {
    const r = filterSections(
      [
        { id: "p", label: "Rules" },
        { id: "c", label: "Overdue reminder", level: 2 },
        { id: "o", label: "Other" },
        { id: "o2", label: "Other child", level: 2 },
      ],
      "rules",
    );
    expect(r.items.map((i) => Boolean(i.hidden))).toEqual([
      false,
      false,
      true,
      true,
    ]);
  });
  it("does not report no matches for an empty list", () => {
    expect(filterSections([], "zzz").noMatches).toBe(false);
  });
  it("accepts a custom matcher", () => {
    const r = filterSections(SECTIONS, "x", (item) => item.id === "danger");
    expect(r.items.filter((i) => !i.hidden).map((i) => i.id)).toEqual([
      "danger",
    ]);
  });
});

describe("guardNavigation", () => {
  it("allows a clean page", () => {
    expect(guardNavigation({ dirty: false })).toBe("allow");
  });
  it("confirms a dirty page", () => {
    expect(guardNavigation({ dirty: true })).toBe("confirm");
  });
  it("never allows leaving while saving", () => {
    expect(guardNavigation({ dirty: false, saving: true, guard: false })).toBe(
      "confirm",
    );
  });
  it("allows a dirty page when the guard is off", () => {
    expect(guardNavigation({ dirty: true, guard: false })).toBe("allow");
  });
});

describe("saveBarProps", () => {
  const base = { dirty: true, blockers: [{ id: "x" }] };
  it("is null when undefined or read-only", () => {
    expect(saveBarProps(undefined, false)).toBeNull();
    expect(saveBarProps(base, true)).toBeNull();
  });
  it("shows only when dirty or saving", () => {
    expect(saveBarProps({ dirty: false }, false)).toBeNull();
    expect(saveBarProps({ dirty: false, saving: true }, false)).not.toBeNull();
    expect(saveBarProps(base, false)).not.toBeNull();
  });
  it("lets disabledReason replace blockers", () => {
    const r = saveBarProps({ ...base, disabledReason: "Fix errors" }, false);
    expect(r?.blockers).toEqual([]);
    expect(r?.disabledReason).toBe("Fix errors");
  });
});

describe("mergeSectionStatus", () => {
  it("marks sections with errors and counts them", () => {
    const r = mergeSectionStatus(SECTIONS, {
      name: "details",
      slug: "details",
      email: "alerts",
      ok: undefined,
    });
    expect(r.items.map((i) => i.status)).toEqual([
      "error",
      undefined,
      "error",
      undefined,
    ]);
    expect(r.errorCount).toBe(3);
    expect(r.errorSections).toBe(2);
  });
  it("keeps the order and other statuses", () => {
    const r = mergeSectionStatus(
      [
        { id: "a", label: "A", status: "done" },
        { id: "b", label: "B" },
      ],
      {},
    );
    expect(r.items.map((i) => i.id)).toEqual(["a", "b"]);
    expect(r.items[0]?.status).toBe("done");
    expect(r.errorCount).toBe(0);
  });
});
