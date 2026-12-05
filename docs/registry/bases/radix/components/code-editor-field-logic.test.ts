import { describe, expect, it } from "vitest";

import {
  CM_LANGUAGE,
  editorDescription,
  isEditorReadOnly,
  rowsToHeight,
} from "@/registry/bases/radix/components/code-editor-field-logic";

describe("rowsToHeight", () => {
  it("is rows * 20 + 24 px", () => {
    expect(rowsToHeight(10)).toBe("224px");
  });
  it("never goes below one row and rounds fractions", () => {
    expect(rowsToHeight(0)).toBe("44px");
    expect(rowsToHeight(-3)).toBe("44px");
    expect(rowsToHeight(2.6)).toBe("84px");
  });
  it("falls back to one row for NaN", () => {
    expect(rowsToHeight(Number.NaN)).toBe("44px");
  });
});

describe("language map", () => {
  it("maps field languages to CodeMirror ids", () => {
    expect(CM_LANGUAGE).toEqual({ ts: "typescript", json: "json" });
  });
  it("describes the expanded dialog per language", () => {
    expect(editorDescription("json")).toBe("Expanded JSON editor");
    expect(editorDescription("ts")).toBe("Expanded TypeScript editor");
  });
});

describe("isEditorReadOnly", () => {
  it("is read-only when readOnly or disabled", () => {
    expect(isEditorReadOnly(false, false)).toBe(false);
    expect(isEditorReadOnly(undefined, undefined)).toBe(false);
    expect(isEditorReadOnly(true, false)).toBe(true);
    expect(isEditorReadOnly(false, true)).toBe(true);
  });
});
