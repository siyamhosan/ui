import { expect, test } from "vitest";

import { formatBytes } from "@/registry/bases/radix/lib/format-bytes";

test("formatBytes", () => {
  expect(formatBytes(512)).toBe("512 B");
  expect(formatBytes(1536)).toBe("1.5 KB");
  expect(formatBytes(5 * 1024 * 1024)).toBe("5 MB");
  expect(formatBytes(15 * 1024 * 1024)).toBe("15 MB");
  expect(formatBytes(3 * 1024 ** 3)).toBe("3 GB");
  expect(formatBytes(-1)).toBe("0 B");
  expect(formatBytes(Number.NaN)).toBe("0 B");
});
