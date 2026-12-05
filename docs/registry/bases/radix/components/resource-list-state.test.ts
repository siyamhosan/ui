import { describe, expect, test } from "vitest";

import {
  applyResourceList,
  createResourceListState,
  pageSelection,
  QUERY_KEY,
  resourceListReducer,
  toActiveFilters,
  togglePageSelection,
} from "@/registry/bases/radix/components/resource-list-state";

const base = createResourceListState({ pageSize: 2 });

describe("resourceListReducer", () => {
  test("query change resets to page 1", () => {
    const s = resourceListReducer(
      { ...base, page: 3 },
      { type: "query", value: "a" },
    );
    expect(s.page).toBe(1);
    expect(s.query).toBe("a");
  });

  test("same query keeps page", () => {
    const s = { ...base, page: 3 };
    expect(resourceListReducer(s, { type: "query", value: "" })).toBe(s);
  });

  test("empty filter value removes the key", () => {
    let s = resourceListReducer(base, {
      type: "filter",
      key: "plan",
      value: "pro",
    });
    expect(s.filters).toEqual({ plan: "pro" });
    s = resourceListReducer(s, { type: "filter", key: "plan", value: "" });
    expect(s.filters).toEqual({});
  });

  test("remove QUERY_KEY clears the search text", () => {
    const s = resourceListReducer(
      { ...base, query: "x", page: 2 },
      { type: "remove", key: QUERY_KEY },
    );
    expect(s.query).toBe("");
    expect(s.page).toBe(1);
  });

  test("page size change resets page; page is floored at 1", () => {
    const s = resourceListReducer(
      { ...base, page: 4 },
      { type: "pageSize", pageSize: 10 },
    );
    expect(s).toMatchObject({ pageSize: 10, page: 1 });
    expect(resourceListReducer(base, { type: "page", page: -2 }).page).toBe(1);
  });

  test("clear drops query and filters", () => {
    const s = resourceListReducer(
      { ...base, query: "q", filters: { a: "1" }, page: 2 },
      { type: "clear" },
    );
    expect(s).toMatchObject({ query: "", filters: {}, page: 1 });
  });
});

describe("selection", () => {
  const sel = new Set(["a", "b"]);
  const withSel = { ...base, page: 2, selected: sel };

  test("select stores ids without touching the view", () => {
    const s = resourceListReducer(base, { type: "select", ids: sel });
    expect(s.selected).toBe(sel);
    expect(s.page).toBe(1);
  });

  test("query, filter, page, page size and clear drop the selection", () => {
    const actions = [
      { type: "query", value: "x" },
      { type: "filter", key: "plan", value: "pro" },
      { type: "page", page: 3 },
      { type: "pageSize", pageSize: 10 },
      { type: "clear" },
    ] as const;
    for (const a of actions) {
      const s = resourceListReducer(
        { ...withSel, query: "q", filters: { a: "1" } },
        a,
      );
      expect(s.selected.size).toBe(0);
    }
  });

  test("no-op actions keep the selection", () => {
    expect(resourceListReducer(withSel, { type: "page", page: 2 })).toBe(
      withSel,
    );
    expect(resourceListReducer(withSel, { type: "query", value: "" })).toBe(
      withSel,
    );
  });

  test("pageSelection is tri-state", () => {
    const ids = ["a", "b", "c"];
    expect(pageSelection(ids, new Set())).toBe(false);
    expect(pageSelection(ids, new Set(["a"]))).toBe("indeterminate");
    expect(pageSelection(ids, new Set(ids))).toBe(true);
    expect(pageSelection([], new Set(["a"]))).toBe(false);
  });

  test("toggle helpers add and remove without mutating", () => {
    const start = new Set(["z"]);
    const on = togglePageSelection(["a", "b"], start, true);
    expect([...on].sort()).toEqual(["a", "b", "z"]);
    expect([...togglePageSelection(["a", "b"], on, false)]).toEqual(["z"]);
    expect([...start]).toEqual(["z"]);
  });
});

describe("toActiveFilters", () => {
  test("search chip first, option labels resolved, unset skipped", () => {
    const chips = toActiveFilters(
      { ...base, query: " acme ", filters: { plan: "pro" } },
      [
        { key: "status", label: "Status" },
        {
          key: "plan",
          label: "Plan",
          options: [{ value: "pro", label: "Pro" }],
        },
      ],
    );
    expect(chips).toEqual([
      { key: "q", label: "Search", value: "acme" },
      { key: "plan", label: "Plan", value: "Pro" },
    ]);
  });
});

describe("applyResourceList", () => {
  const items = ["alpha", "beta", "gamma", "delta", "omega"].map((name, i) => ({
    name,
    tier: i % 2 ? "b" : "a",
  }));
  const opts = {
    match: (i: (typeof items)[number], q: string) => i.name.includes(q),
    filters: { tier: (i: (typeof items)[number], v: string) => i.tier === v },
  };

  test("pages results", () => {
    const r = applyResourceList(items, { ...base, page: 2 }, opts);
    expect(r.rows.map((i) => i.name)).toEqual(["gamma", "delta"]);
    expect(r.total).toBe(5);
    expect(r.pageCount).toBe(3);
  });

  test("clamps page past the end", () => {
    const r = applyResourceList(items, { ...base, page: 9 }, opts);
    expect(r.page).toBe(3);
    expect(r.rows.map((i) => i.name)).toEqual(["omega"]);
  });

  test("search is case-insensitive and combines with filters", () => {
    const r = applyResourceList(
      items,
      { ...base, query: "A", filters: { tier: "a" } },
      opts,
    );
    expect(r.rows.map((i) => i.name)).toEqual(["alpha", "gamma"]);
    expect(r.total).toBe(3);
  });

  test("empty result keeps page 1 of 1", () => {
    const r = applyResourceList(items, { ...base, query: "zzz" }, opts);
    expect(r).toMatchObject({ rows: [], total: 0, pageCount: 1, page: 1 });
  });
});
