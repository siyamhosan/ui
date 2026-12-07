import { describe, expect, it } from "vitest";

import {
  badgeLabel,
  countItems,
  filterGroups,
  formatCount,
  type NavGroup,
  nextCollapsed,
  readPersisted,
  resolveActive,
  sumCounts,
} from "@/registry/bases/radix/components/app-sidebar-logic";

const groups: NavGroup[] = [
  {
    id: "main",
    label: "Main",
    items: [
      { id: "home", label: "Overview", href: "/" },
      {
        id: "projects",
        label: "Projects",
        href: "/projects",
        count: 2,
        children: [
          {
            id: "archived",
            label: "Archived",
            href: "/projects/archived",
            count: 5,
          },
          { id: "templates", label: "Templates", href: "/projects/templates" },
        ],
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    items: [
      {
        id: "billing",
        label: "Billing",
        href: "/settings/billing",
        keywords: ["invoices"],
      },
      { id: "cafe", label: "Café", href: "/cafe" },
    ],
  },
];

describe("formatCount", () => {
  it("hides zero, negative and NaN", () => {
    expect(formatCount(0)).toBe("");
    expect(formatCount(-2)).toBe("");
    expect(formatCount(Number.NaN)).toBe("");
    expect(formatCount(undefined)).toBe("");
  });
  it("caps large counts", () => {
    expect(formatCount(7)).toBe("7");
    expect(formatCount(99)).toBe("99");
    expect(formatCount(100)).toBe("99+");
  });
  it("builds a label", () => {
    expect(badgeLabel("Tasks", 12)).toBe("Tasks, 12");
    expect(badgeLabel("Tasks", 0)).toBe("Tasks");
  });
});

describe("filterGroups", () => {
  it("returns the same array for an empty query", () => {
    expect(filterGroups(groups, "  ")).toBe(groups);
  });
  it("returns nothing when no item matches", () => {
    expect(filterGroups(groups, "zzz")).toEqual([]);
  });
  it("keeps only matching items and their group", () => {
    const out = filterGroups(groups, "bill");
    expect(out.map((g) => g.id)).toEqual(["settings"]);
    expect(out[0]?.items.map((i) => i.id)).toEqual(["billing"]);
  });
  it("matches keywords but not hrefs", () => {
    expect(filterGroups(groups, "invoices")).toHaveLength(1);
    expect(filterGroups(groups, "/settings")).toEqual([]);
  });
  it("ignores case and diacritics", () => {
    expect(filterGroups(groups, "CAFE")[0]?.items[0]?.id).toBe("cafe");
  });
  it("keeps the parent when a child matches", () => {
    const item = filterGroups(groups, "archiv")[0]?.items[0];
    expect(item?.id).toBe("projects");
    expect(item?.children?.map((c) => c.id)).toEqual(["archived"]);
  });
  it("counts items", () => {
    expect(countItems(groups)).toBe(6);
  });
});

describe("resolveActive", () => {
  it("matches the root only exactly", () => {
    expect(resolveActive(groups, "/")).toBe("home");
    expect(resolveActive(groups, "/nowhere")).toBeNull();
  });
  it("prefers the longest prefix", () => {
    expect(resolveActive(groups, "/projects/archived/42")).toBe("archived");
    expect(resolveActive(groups, "/projects/other")).toBe("projects");
  });
  it("ignores query and hash and partial segments", () => {
    expect(resolveActive(groups, "/projects?tab=1#x")).toBe("projects");
    expect(resolveActive(groups, "/projectsfoo")).toBeNull();
  });
  it("matches an href with a trailing slash", () => {
    const slashed: NavGroup[] = [
      { id: "g", items: [{ id: "a", label: "A", href: "/a/" }] },
    ];
    expect(resolveActive(slashed, "/a")).toBe("a");
    expect(resolveActive(slashed, "/a/b")).toBe("a");
  });
});

describe("collapse state", () => {
  it("steps through events", () => {
    expect(nextCollapsed(false, "toggle")).toBe(true);
    expect(nextCollapsed(true, "toggle")).toBe(false);
    expect(nextCollapsed(false, "collapse")).toBe(true);
    expect(nextCollapsed(true, "expand")).toBe(false);
  });
  it("reads persisted values defensively", () => {
    expect(readPersisted("true")).toBe(true);
    expect(readPersisted("false")).toBe(false);
    expect(readPersisted("{oops")).toBeNull();
    expect(readPersisted('"yes"')).toBeNull();
    expect(readPersisted(null)).toBeNull();
  });
});

describe("sumCounts", () => {
  it("adds children to the parent", () => {
    expect(sumCounts(groups[0]!.items[1]!)).toBe(7);
    expect(sumCounts(groups[0]!.items[0]!)).toBe(0);
  });
});
