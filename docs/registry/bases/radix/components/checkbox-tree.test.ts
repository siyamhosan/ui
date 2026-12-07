import { describe, expect, it } from "vitest";

import {
  filterTree,
  flattenVisible,
  indexTree,
  leafIds,
  matchRange,
  nextFocus,
  nodeState,
  summary,
  toggleNode,
  type TreeLike,
  typeAhead,
} from "@/registry/bases/radix/components/checkbox-tree-logic";

const tree: TreeLike[] = [
  {
    id: "billing",
    text: "Billing",
    children: [
      { id: "billing.read", text: "Read invoices" },
      { id: "billing.write", text: "Edit invoices" },
      { id: "billing.export", text: "Export", disabled: true },
    ],
  },
  {
    id: "projects",
    text: "Projects",
    children: [
      {
        id: "projects.tasks",
        text: "Tasks",
        children: [
          { id: "t.view", text: "View tasks" },
          { id: "t.edit", text: "Edit tasks" },
        ],
      },
      { id: "projects.café", text: "Café board" },
    ],
  },
  { id: "empty", text: "Empty", children: [] },
  { id: "locked", text: "Locked", children: [{ id: "l1", disabled: true }] },
];

describe("leafIds and indexTree", () => {
  it("collects leaves through levels", () => {
    expect(leafIds(tree[1] as TreeLike)).toEqual([
      "t.view",
      "t.edit",
      "projects.café",
    ]);
  });
  it("indexes parents and levels", () => {
    const index = indexTree(tree);
    expect(index.parent.get("t.view")).toBe("projects.tasks");
    expect(index.level.get("t.view")).toBe(3);
    expect(index.parent.get("billing")).toBeNull();
  });
});

describe("nodeState", () => {
  const billing = tree[0] as TreeLike;
  it("is false, mixed and true over enabled leaves", () => {
    expect(nodeState(billing, new Set()).checked).toBe(false);
    expect(nodeState(billing, new Set(["billing.read"])).checked).toBe("mixed");
    expect(
      nodeState(billing, new Set(["billing.read", "billing.write"])),
    ).toEqual({ checked: true, selected: 2, total: 2 });
  });
  it("counts disabled leaves when asked", () => {
    expect(
      nodeState(billing, new Set(["billing.read", "billing.write"]), {
        countDisabled: true,
      }),
    ).toEqual({ checked: "mixed", selected: 2, total: 3 });
  });
  it("handles empty and all-disabled groups", () => {
    expect(nodeState(tree[2] as TreeLike, new Set())).toEqual({
      checked: false,
      selected: 0,
      total: 0,
    });
    expect(nodeState(tree[3] as TreeLike, new Set(["l1"])).total).toBe(0);
  });
  it("works over three levels", () => {
    const projects = tree[1] as TreeLike;
    expect(nodeState(projects, new Set(["t.view"])).checked).toBe("mixed");
    expect(
      nodeState(projects, new Set(["t.view", "t.edit", "projects.café"]))
        .checked,
    ).toBe(true);
  });
});

describe("toggleNode", () => {
  const billing = tree[0] as TreeLike;
  it("selects enabled leaves from false or mixed", () => {
    expect([...toggleNode(billing, new Set())].sort()).toEqual([
      "billing.read",
      "billing.write",
    ]);
    expect(
      toggleNode(billing, new Set(["billing.read"])).has("billing.write"),
    ).toBe(true);
  });
  it("clears from true and leaves disabled leaves alone", () => {
    const start = new Set(["billing.read", "billing.write", "billing.export"]);
    const next = toggleNode(billing, start);
    expect([...next]).toEqual(["billing.export"]);
  });
  it("returns the same set when there is nothing to change", () => {
    const empty = new Set<string>();
    expect(toggleNode(tree[2] as TreeLike, empty)).toBe(empty);
    expect(toggleNode(tree[3] as TreeLike, empty)).toBe(empty);
  });
});

describe("filterTree", () => {
  it("keeps matches and their ancestors", () => {
    const f = filterTree(tree, "view");
    expect(f.matches).toEqual(new Set(["t.view"]));
    expect(f.visible.has("projects")).toBe(true);
    expect(f.visible.has("projects.tasks")).toBe(true);
    expect(f.visible.has("t.edit")).toBe(false);
    expect(f.autoExpand).toEqual(new Set(["projects", "projects.tasks"]));
  });
  it("keeps every child of a matching group", () => {
    const f = filterTree(tree, "billing");
    expect(f.visible.has("billing.export")).toBe(true);
    expect(f.autoExpand.has("billing")).toBe(true);
  });
  it("ignores case and diacritics", () => {
    expect(filterTree(tree, "CAFE").matches.has("projects.café")).toBe(true);
    expect(filterTree(tree, "café").matches.has("projects.café")).toBe(true);
  });
  it("shows everything for an empty query", () => {
    const f = filterTree(tree, "  ");
    expect(f.matches.size).toBe(0);
    expect(f.visible.size).toBeGreaterThan(8);
  });
  it("finds nothing for a miss", () => {
    expect(filterTree(tree, "zzz").visible.size).toBe(0);
  });
});

describe("matchRange", () => {
  it("returns the range in the original text", () => {
    expect(matchRange("Café board", "cafe")).toEqual([0, 4]);
    expect(matchRange("Edit tasks", "task")).toEqual([5, 9]);
    expect(matchRange("x", "")).toBeNull();
  });
});

describe("flattenVisible and nextFocus", () => {
  const expanded = new Set(["projects"]);
  const rows = flattenVisible(tree, expanded);
  it("lists rows with levels and positions", () => {
    expect(rows.map((r) => r.id)).toEqual([
      "billing",
      "projects",
      "projects.tasks",
      "projects.café",
      "empty",
      "locked",
    ]);
    expect(rows[3]).toMatchObject({ level: 2, posinset: 2, setsize: 2 });
  });
  it("limits to visible ids", () => {
    const f = filterTree(tree, "view");
    const out = flattenVisible(
      tree,
      new Set(["projects", "projects.tasks"]),
      f.visible,
    );
    expect(out.map((r) => r.id)).toEqual([
      "projects",
      "projects.tasks",
      "t.view",
    ]);
  });
  it("moves with arrows, Home and End", () => {
    expect(nextFocus(rows, 0, "ArrowDown").index).toBe(1);
    expect(nextFocus(rows, 0, "ArrowUp").index).toBe(0);
    expect(nextFocus(rows, 2, "End").index).toBe(5);
    expect(nextFocus(rows, 2, "Home").index).toBe(0);
  });
  it("expands, enters, collapses and goes to the parent", () => {
    expect(nextFocus(rows, 0, "ArrowRight")).toEqual({
      index: 0,
      expand: ["billing"],
    });
    expect(nextFocus(rows, 1, "ArrowRight").index).toBe(2);
    expect(nextFocus(rows, 1, "ArrowLeft")).toEqual({
      index: 1,
      collapse: ["projects"],
    });
    expect(nextFocus(rows, 3, "ArrowLeft").index).toBe(1);
    expect(nextFocus(rows, 3, "ArrowRight").index).toBe(3);
  });
  it("expands siblings with *", () => {
    expect(nextFocus(rows, 0, "*").expand).toEqual([
      "billing",
      "empty",
      "locked",
    ]);
  });
});

describe("typeAhead", () => {
  const rows = flattenVisible(tree, new Set(["projects"]));
  it("finds the next row by prefix and wraps", () => {
    expect(typeAhead(rows, 0, "p")).toBe(1);
    expect(typeAhead(rows, 1, "p")).toBe(1);
    expect(typeAhead(rows, 4, "b")).toBe(0);
    expect(typeAhead(rows, 0, "zz")).toBe(0);
  });
});

describe("summary", () => {
  it("counts selected leaves", () => {
    expect(summary(tree, new Set(["t.view", "billing.read"]))).toBe("2 of 7");
  });
});
