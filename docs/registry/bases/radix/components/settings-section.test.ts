import { expect, test } from "vitest";

import {
  canSave,
  startSave,
} from "@/registry/bases/radix/components/settings-section-logic";

test("needs dirty", () => {
  expect(canSave({ dirty: false })).toBe(false);
  expect(canSave({ dirty: true })).toBe(true);
});

test("blocked while saving or read-only", () => {
  expect(canSave({ dirty: true, saving: true })).toBe(false);
  expect(canSave({ dirty: true, disabled: true })).toBe(false);
});

test("blocked while the form has a reason it can't be saved", () => {
  expect(canSave({ dirty: true, blocked: "Design fields › URL missing" })).toBe(
    false,
  );
  expect(canSave({ dirty: true, blocked: null })).toBe(true);
});

import { footerParts } from "@/registry/bases/radix/components/settings-section-logic";

test("footer: extra actions survive without the save bar (E-26)", () => {
  expect(footerParts({ saveBar: true, hasExtra: false })).toEqual({
    bar: true,
    extra: false,
    any: true,
  });
  expect(footerParts({ saveBar: false, hasExtra: true })).toEqual({
    bar: false,
    extra: true,
    any: true,
  });
  expect(footerParts({ saveBar: false, hasExtra: false }).any).toBe(false);
});

test("a failed save is not an unhandled rejection; a good one still runs", async () => {
  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => unhandled.push(reason);
  process.on("unhandledRejection", onUnhandled);
  try {
    await startSave(() => Promise.reject(new Error("412")));
    await startSave(() => {
      throw new Error("sync");
    });
    let ran = false;
    await startSave(async () => {
      ran = true;
    });
    await new Promise((r) => setTimeout(r, 0));
    expect(ran).toBe(true);
    expect(unhandled).toEqual([]);
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
});
