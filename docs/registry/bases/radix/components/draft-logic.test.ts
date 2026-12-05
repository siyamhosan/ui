import { describe, expect, it } from "vitest";

import {
  changedKeys,
  deepEqual,
  type DraftState,
  initDraft,
  isDirty,
  reduceDraft,
} from "@/registry/bases/radix/components/draft-logic";

type V = { name: string; tags: string[] };
const A: V = { name: "A", tags: ["x"] };

describe("deepEqual", () => {
  it("ignores key order and compares nested values", () => {
    expect(deepEqual({ a: 1, b: [1, 2] }, { b: [1, 2], a: 1 })).toBe(true);
    expect(deepEqual({ a: 1 }, { a: 2 })).toBe(false);
    expect(deepEqual([1], { 0: 1 })).toBe(false);
    expect(deepEqual(null, {})).toBe(false);
  });
});

describe("reduceDraft", () => {
  it("tracks dirty state and changed keys", () => {
    const s = reduceDraft(initDraft(A), {
      type: "edit",
      draft: { ...A, name: "B" },
    });
    expect(isDirty(s)).toBe(true);
    expect(changedKeys(s)).toEqual(["name"]);
  });

  it("follows the server silently when clean", () => {
    const next = { ...A, name: "S" };
    const s = reduceDraft(initDraft(A), { type: "server", server: next });
    expect(s.draft).toEqual(next);
    expect(s.conflict).toBeNull();
  });

  it("flags a conflict when the server changes under a dirty draft", () => {
    let s: DraftState<V> = initDraft(A);
    s = reduceDraft(s, { type: "edit", draft: { ...A, name: "mine" } });
    s = reduceDraft(s, { type: "server", server: { ...A, name: "theirs" } });
    expect(s.conflict?.name).toBe("theirs");
    expect(s.draft.name).toBe("mine");
  });

  it("is idempotent for an unchanged or repeated server value", () => {
    let s: DraftState<V> = initDraft(A);
    expect(reduceDraft(s, { type: "server", server: { ...A } })).toBe(s);
    s = reduceDraft(s, { type: "edit", draft: { ...A, name: "m" } });
    const c = reduceDraft(s, { type: "server", server: { ...A, name: "t" } });
    expect(
      reduceDraft(c, { type: "server", server: { ...A, name: "t" } }),
    ).toBe(c);
  });

  it("clears a stale conflict when the server returns to the baseline", () => {
    let s = initDraft(A);
    s = reduceDraft(s, { type: "edit", draft: { ...A, name: "mine" } });
    s = reduceDraft(s, { type: "server", server: { ...A, name: "theirs" } });
    expect(s.conflict).not.toBeNull();
    s = reduceDraft(s, { type: "server", server: A });
    expect(s.conflict).toBeNull();
    expect(s.draft.name).toBe("mine");
  });
  it("clears the conflict when the server catches up to the draft", () => {
    let s: DraftState<V> = initDraft(A);
    s = reduceDraft(s, { type: "edit", draft: { ...A, name: "m" } });
    s = reduceDraft(s, { type: "server", server: { ...A, name: "m" } });
    expect(s.conflict).toBeNull();
    expect(isDirty(s)).toBe(false);
  });

  it("keepMine rebases, acceptServer takes theirs", () => {
    let s: DraftState<V> = initDraft(A);
    s = reduceDraft(s, { type: "edit", draft: { ...A, name: "m" } });
    s = reduceDraft(s, { type: "server", server: { ...A, name: "t" } });
    const kept = reduceDraft(s, { type: "keepMine" });
    expect(kept.baseline.name).toBe("t");
    expect(kept.draft.name).toBe("m");
    expect(isDirty(kept)).toBe(true);
    const took = reduceDraft(s, { type: "acceptServer" });
    expect(took.draft.name).toBe("t");
    expect(isDirty(took)).toBe(false);
  });

  it("discard and saved reset", () => {
    let s: DraftState<V> = initDraft(A);
    s = reduceDraft(s, { type: "edit", draft: { ...A, name: "m" } });
    expect(isDirty(reduceDraft(s, { type: "discard" }))).toBe(false);
    expect(
      reduceDraft(s, { type: "saved", value: s.draft }).baseline.name,
    ).toBe("m");
  });
});
