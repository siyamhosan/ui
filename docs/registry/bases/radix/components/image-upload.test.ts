import { expect, test } from "vitest";

import { validateImage } from "@/registry/bases/radix/components/image-upload-logic";

const accept = ["image/png", "image/webp"];
test("validateImage", () => {
  expect(
    validateImage({ name: "a.png", type: "image/png", size: 10 }, { accept }),
  ).toBeNull();
  expect(
    validateImage({ name: "a.gif", type: "image/gif", size: 10 }, { accept }),
  ).toContain("not an accepted");
  expect(
    validateImage(
      { name: "a.png", type: "image/png", size: 3_000_000 },
      { accept, maxBytes: 1_000_000 },
    ),
  ).toContain("limit");
  expect(
    validateImage(
      { name: "a.svg", type: "image/svg+xml", size: 1 },
      { accept: ["image/*"] },
    ),
  ).toBeNull();
  expect(
    validateImage({ name: "A.PNG", type: "", size: 1 }, { accept: [".png"] }),
  ).toBeNull();
});

import { removeVisible } from "@/registry/bases/radix/components/image-upload-logic";

test("removeVisible: stored images need an onRemove, picked files can always be cleared", () => {
  expect(removeVisible({ hasFile: false, hasOnRemove: false })).toBe(false);
  expect(removeVisible({ hasFile: false, hasOnRemove: true })).toBe(true);
  expect(removeVisible({ hasFile: true, hasOnRemove: false })).toBe(true);
});
