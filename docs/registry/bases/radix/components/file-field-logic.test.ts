import { describe, expect, test } from "vitest";

import {
  fileProblem,
  formatBytes,
  matchesAccept,
  tooBig,
} from "@/registry/bases/radix/components/file-field-logic";

describe("file-field-logic", () => {
  test("formatBytes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5 MB");
  });
  test("matchesAccept by extension, mime and wildcard", () => {
    const f = { name: "Members.CSV", type: "text/csv" };
    expect(matchesAccept(f, [".csv"])).toBe(true);
    expect(matchesAccept(f, ["text/csv"])).toBe(true);
    expect(matchesAccept(f, ["image/*"])).toBe(false);
    expect(
      matchesAccept({ name: "a.png", type: "image/png" }, ["image/*"]),
    ).toBe(true);
    expect(matchesAccept(f, undefined)).toBe(true);
  });
  test("fileProblem order: type, empty, size", () => {
    const base = { name: "a.csv", type: "text/csv", size: 10 };
    expect(fileProblem(base, { accept: [".csv"], maxBytes: 100 })).toBeNull();
    expect(fileProblem(base, { accept: [".png"] })).toContain("accepted");
    expect(fileProblem({ ...base, size: 0 }, {})).toContain("empty");
    expect(fileProblem({ ...base, size: 2048 }, { maxBytes: 1024 })).toContain(
      "limit",
    );
  });
});

import { fileMeta } from "@/registry/bases/radix/components/file-field-logic";

describe("fileMeta", () => {
  const file = { name: "a.csv", size: 2048 };
  test("idle shows the size", () => {
    expect(fileMeta(file, {})).toEqual({
      text: "2 KB",
      busy: false,
      progress: null,
    });
  });
  test("uploading is busy and carries progress", () => {
    expect(fileMeta(file, { status: "uploading", progress: 40 })).toEqual({
      text: "Uploading 40%",
      busy: true,
      progress: 40,
    });
    expect(fileMeta(file, { status: "uploading" }).progress).toBeNull();
  });
  test("uploaded shows the label, falling back to the size", () => {
    expect(
      fileMeta(file, { status: "uploaded", uploadedLabel: "Uploaded" }).text,
    ).toBe("Uploaded · 2 KB");
    expect(fileMeta(file, { status: "uploaded" }).text).toBe("Uploaded · 2 KB");
  });
});

describe("tooBig", () => {
  test("a file just over the limit does not read as the limit itself", () => {
    const mb = 1024 * 1024;
    expect(tooBig("logo.png", 2 * mb + 10, 2 * mb)).toBe(
      "logo.png is just over the 2 MB limit.",
    );
    expect(tooBig("logo.png", 5 * mb, 2 * mb)).toBe(
      "logo.png is 5 MB; the limit is 2 MB.",
    );
  });
});
