import { describe, expect, test } from "vitest";

import {
  fileKind,
  queueLine,
  rejectReason,
  splitFiles,
  summarizeQueue,
} from "@/registry/bases/radix/components/upload-queue-logic";

describe("upload queue logic", () => {
  test("accepts by mime, wildcard and extension", () => {
    const png = { name: "Logo.PNG", type: "image/png", size: 10 };
    expect(rejectReason(png, { accept: ["image/*"] })).toBeNull();
    expect(rejectReason(png, { accept: ["image/png"] })).toBeNull();
    expect(rejectReason(png, { accept: [".png"] })).toBeNull();
    expect(rejectReason(png, { accept: ["application/pdf"] })).toBe(
      "Type not allowed",
    );
  });
  test("rejects oversize", () => {
    const big = { name: "a.png", type: "image/png", size: 3 * 1024 * 1024 };
    expect(rejectReason(big, { maxSizeBytes: 2 * 1024 * 1024 })).toBe(
      "Over 2 MB",
    );
  });
  test("splits accepted and rejected", () => {
    const r = splitFiles(
      [
        { name: "a.png", type: "image/png", size: 1 },
        { name: "b.exe", type: "application/x-msdownload", size: 1 },
      ],
      { accept: ["image/*"] },
    );
    expect(r.accepted).toHaveLength(1);
    expect(r.rejected).toEqual([{ name: "b.exe", reason: "Type not allowed" }]);
  });
  test("summarises the queue", () => {
    const s = summarizeQueue([
      { status: "done" },
      { status: "uploading", progress: 50 },
      { status: "error" },
      { status: "queued" },
    ]);
    expect(s).toMatchObject({
      total: 4,
      done: 1,
      failed: 1,
      active: 1,
      queued: 1,
      percent: 63,
      settled: false,
    });
    expect(
      summarizeQueue([{ status: "done" }, { status: "error" }]).settled,
    ).toBe(true);
    expect(summarizeQueue([]).settled).toBe(false);
  });

  test("classifies files by mime then extension", () => {
    expect(fileKind("a.bin", "image/png")).toBe("image");
    expect(fileKind("rules.PDF")).toBe("pdf");
    expect(fileKind("clip.mov")).toBe("video");
    expect(fileKind("members.csv")).toBe("sheet");
    expect(fileKind("notes")).toBe("other");
  });

  test("aggregate line states", () => {
    const line = (items: Parameters<typeof summarizeQueue>[0]) =>
      queueLine(summarizeQueue(items));
    expect(line([{ status: "done" }, { status: "uploading" }])).toBe(
      "1 of 2 uploaded",
    );
    expect(line([{ status: "done" }, { status: "done" }])).toBe(
      "All 2 uploaded",
    );
    expect(line([{ status: "done" }, { status: "error" }])).toBe(
      "1 of 2 uploaded, 1 failed",
    );
    expect(line([{ status: "queued" }, { status: "error" }])).toBe(
      "0 of 2 uploaded, 1 failed",
    );
  });
});
