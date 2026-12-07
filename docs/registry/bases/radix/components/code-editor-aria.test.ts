import { expect, test } from "vitest";

import { contentAria } from "@/registry/bases/radix/components/code-editor-aria";

test("names the editable element and marks it multiline", () => {
  expect(contentAria({ label: "Mapper source" })).toEqual({
    "aria-label": "Mapper source",
    "aria-multiline": "true",
  });
});

test("carries read-only, the field's description/error ids and invalid on the editable element", () => {
  expect(
    contentAria({
      label: "Mapper source",
      readOnly: true,
      describedBy: "f-desc f-err",
      invalid: true,
    }),
  ).toEqual({
    "aria-label": "Mapper source",
    "aria-multiline": "true",
    "aria-readonly": "true",
    "aria-describedby": "f-desc f-err",
    "aria-invalid": "true",
  });
});

test("puts the field id on the editable element so a label reaches it", () => {
  expect(contentAria({ id: "src", label: "Mapper source" }).id).toBe("src");
  expect("id" in contentAria({ label: "Mapper source" })).toBe(false);
});
