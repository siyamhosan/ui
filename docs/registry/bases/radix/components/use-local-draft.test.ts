import { expect, test } from "vitest";

import {
  clearAllDrafts,
  DRAFT_TTL_MS,
  draftStorageKey,
  readDraft,
  serializeDraft,
} from "@/registry/bases/radix/components/use-local-draft";

const at = { now: 1000 };

test("round trip for the same revision", () => {
  const raw = serializeDraft({ title: "Final" }, 7, 1000);
  expect(readDraft<{ title: string }>(raw, 7, at)).toEqual({
    kind: "ok",
    value: { title: "Final" },
    savedAt: 1000,
  });
});
test("another revision is stale, not restored", () => {
  const raw = serializeDraft("x", 7, 1000);
  expect(readDraft(raw, 8, at)).toEqual({ kind: "stale", savedAt: 1000 });
  expect(readDraft(serializeDraft("x", "a", 1), "b", at).kind).toBe("stale");
});
test("missing, corrupt or partial entries are no draft", () => {
  expect(readDraft(null, 1).kind).toBe("none");
  expect(readDraft("{oops", 1).kind).toBe("none");
  expect(readDraft(JSON.stringify({ revision: 1 }), 1).kind).toBe("none");
  expect(readDraft("null", 1).kind).toBe("none");
});
test("falsy values are valid drafts", () => {
  expect(readDraft(serializeDraft(0, 1, 5), 1, at)).toEqual({
    kind: "ok",
    value: 0,
    savedAt: 5,
  });
});
test("keys are namespaced per document", () => {
  expect(draftStorageKey("org1:tpl9")).toBe("draft:org1:tpl9");
});

test("a draft older than the TTL (default 7 days) is expired", () => {
  const raw = serializeDraft("x", 1, 1000);
  expect(readDraft(raw, 1, { now: 1000 + DRAFT_TTL_MS }).kind).toBe("ok");
  expect(readDraft(raw, 1, { now: 1001 + DRAFT_TTL_MS }).kind).toBe("expired");
  // Expired wins over stale: an old draft of another revision is dropped too.
  expect(readDraft(raw, 2, { now: 1001 + DRAFT_TTL_MS }).kind).toBe("expired");
});
test("ttlMs is configurable and a future savedAt is not trusted", () => {
  const raw = serializeDraft("x", 1, 1000);
  expect(readDraft(raw, 1, { now: 5000, ttlMs: 1000 }).kind).toBe("expired");
  expect(readDraft(raw, 1, { now: 5000, ttlMs: 10_000 }).kind).toBe("ok");
  const future = serializeDraft("x", 1, 10 * 60_000);
  expect(readDraft(future, 1, { now: 1000 }).kind).toBe("expired");
});
test("clearAllDrafts removes only draft: keys and reports the count", () => {
  const data = new Map<string, string>([
    ["draft:a", "1"],
    ["draft:org:b", "2"],
    ["theme", "dark"],
  ]);
  const fake = {
    get length() {
      return data.size;
    },
    key: (i: number) => [...data.keys()][i] ?? null,
    removeItem: (k: string) => void data.delete(k),
  } as unknown as Storage;
  expect(clearAllDrafts(fake)).toBe(2);
  expect([...data.keys()]).toEqual(["theme"]);
  expect(clearAllDrafts(fake)).toBe(0);
  expect(clearAllDrafts(null)).toBe(0);
});
