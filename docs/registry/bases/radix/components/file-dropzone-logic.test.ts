import { describe, expect, test } from "vitest";

import {
  type PasteScope,
  pasteTarget,
} from "@/registry/bases/radix/components/file-dropzone-logic";

describe("pasteTarget", () => {
  test("maps scope to the element that listens", () => {
    const form = {} as Element;
    const self = {} as Element;
    const scopes: [PasteScope, string][] = [
      ["self", "self"],
      ["form", "form"],
      ["window", "window"],
    ];
    expect(scopes.map(([s]) => pasteTarget(s, self, form))).toEqual([
      self,
      form,
      "window",
    ]);
    expect(pasteTarget("form", self, null)).toBe(self);
  });
});
