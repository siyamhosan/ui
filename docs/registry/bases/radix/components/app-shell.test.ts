import { describe, expect, it } from "vitest";

import {
  announcement,
  type BarEntry,
  barsReducer,
  freshMessage,
  initialBars,
  orderBars,
  parseCollapsedCookie,
  routeFocusKey,
  serializeCollapsedCookie,
  shouldWriteVar,
  sidebarWidth,
  type StoredBar,
  totalHeight,
} from "@/registry/bases/radix/components/app-shell-logic";

const bar = (id: string, layer: BarEntry["layer"], seq: number): StoredBar => ({
  id,
  layer,
  node: null,
  seq,
});

describe("cookie", () => {
  it("reads the collapsed flag", () => {
    expect(parseCollapsedCookie("a=1; sb=collapsed", "sb")).toBe(true);
    expect(parseCollapsedCookie("sb=expanded; a=1", "sb")).toBe(false);
  });

  it("returns null for missing or garbage values", () => {
    expect(parseCollapsedCookie("a=1", "sb")).toBeNull();
    expect(parseCollapsedCookie("sb=maybe", "sb")).toBeNull();
    expect(parseCollapsedCookie("", "sb")).toBeNull();
    expect(parseCollapsedCookie(undefined, "sb")).toBeNull();
    expect(parseCollapsedCookie("sbx=collapsed", "sb")).toBeNull();
  });

  it("serializes with a one year lifetime", () => {
    const text = serializeCollapsedCookie("sb", true);
    expect(text).toBe("sb=collapsed; Max-Age=31536000; Path=/; SameSite=Lax");
    expect(parseCollapsedCookie(text, "sb")).toBe(true);
    expect(serializeCollapsedCookie("sb", false)).toContain("sb=expanded");
  });
});

describe("orderBars", () => {
  it("is empty for no bars", () => {
    expect(orderBars([])).toEqual([]);
  });

  it("sorts by layer then registration order", () => {
    const out = orderBars([
      bar("s1", "selection", 0),
      bar("a1", "action", 1),
      bar("v1", "save", 2),
      bar("a2", "action", 3),
    ]);
    expect(out.map((b) => b.id)).toEqual(["a1", "a2", "v1", "s1"]);
  });

  it("keeps the newest entry of a duplicate id", () => {
    const out = orderBars([bar("x", "save", 0), bar("x", "action", 4)]);
    expect(out).toHaveLength(1);
    expect(out[0]?.layer).toBe("action");
  });
});

describe("barsReducer", () => {
  const entry: BarEntry = { id: "save", layer: "save", node: null };

  it("registers and replaces by id", () => {
    let s = barsReducer(initialBars(), { type: "register", bar: entry });
    s = barsReducer(s, {
      type: "register",
      bar: { ...entry, layer: "action" },
    });
    expect(s.bars).toHaveLength(1);
    expect(s.bars[0]?.layer).toBe("action");
    expect(s.bars[0]?.seq).toBe(1);
  });

  it("unregister is idempotent", () => {
    const s = barsReducer(initialBars(), { type: "register", bar: entry });
    const once = barsReducer(s, { type: "unregister", id: "save" });
    const twice = barsReducer(once, { type: "unregister", id: "save" });
    expect(once.bars).toEqual([]);
    expect(twice).toBe(once);
  });

  it("update patches a known id and ignores an unknown one", () => {
    const s = barsReducer(initialBars(), { type: "register", bar: entry });
    const next = barsReducer(s, {
      type: "update",
      id: "save",
      patch: { layer: "selection" },
    });
    expect(next.bars[0]?.layer).toBe("selection");
    expect(
      barsReducer(s, {
        type: "update",
        id: "nope",
        patch: { layer: "action" },
      }),
    ).toBe(s);
  });
});

describe("measuring", () => {
  it("sums heights and ignores bad values", () => {
    expect(totalHeight([40, 56.5])).toBe(96.5);
    expect(totalHeight([40, Number.NaN, -10, 0])).toBe(40);
    expect(totalHeight([])).toBe(0);
  });

  it("skips writes within half a pixel", () => {
    expect(shouldWriteVar(null, 56)).toBe(true);
    expect(shouldWriteVar(56, 56.4)).toBe(false);
    expect(shouldWriteVar(56, 56.5)).toBe(true);
    expect(shouldWriteVar(56, Number.NaN)).toBe(false);
  });
});

describe("routeFocusKey", () => {
  it("is false on first mount", () => {
    expect(routeFocusKey(null, "/projects")).toBe(false);
    expect(routeFocusKey(undefined, "/projects")).toBe(false);
  });

  it("is true only when the path differs", () => {
    expect(routeFocusKey("/projects", "/tasks")).toBe(true);
    expect(routeFocusKey("/projects?page=1", "/projects?page=2")).toBe(false);
    expect(routeFocusKey("/projects#a", "/projects#b")).toBe(false);
  });
});

describe("announcement", () => {
  it("joins title and app name", () => {
    expect(announcement("Invoices", "Acme")).toBe("Invoices - Acme");
    expect(announcement("  Invoices ", " Acme ")).toBe("Invoices - Acme");
  });

  it("falls back to the app name", () => {
    expect(announcement("", "Acme")).toBe("Acme");
    expect(announcement(undefined, "Acme")).toBe("Acme");
    expect(announcement("Invoices")).toBe("Invoices");
  });
});

describe("sidebarWidth", () => {
  it("follows the collapsed state on desktop only", () => {
    expect(sidebarWidth(false, true)).toBe("220px");
    expect(sidebarWidth(true, true)).toBe("3.5rem");
    expect(sidebarWidth(false, false)).toBe("0px");
    expect(sidebarWidth(true, false)).toBe("0px");
  });
});

describe("freshMessage", () => {
  it("changes an identical message so it is announced again", () => {
    expect(freshMessage("Acme", "Acme")).not.toBe("Acme");
    expect(freshMessage("Acme\u00a0", "Acme")).toBe("Acme");
  });

  it("leaves a different or empty message alone", () => {
    expect(freshMessage("A", "B")).toBe("B");
    expect(freshMessage("", "")).toBe("");
  });
});
