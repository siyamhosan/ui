import { describe, expect, test } from "vitest";

import {
  qrPath,
  QUIET_ZONE,
} from "@/registry/bases/radix/components/qr-code-logic";

describe("qrPath", () => {
  test("draws dark modules inside a quiet zone, and is the same every time", () => {
    const url =
      "otpauth://totp/Example:a@b.example.com?secret=ABCDEFGH&issuer=Example";
    const a = qrPath(url);
    expect(a.size).toBeGreaterThan(QUIET_ZONE * 2 + 20);
    expect(a.path.startsWith("M")).toBe(true);
    expect(qrPath(url)).toEqual(a);
    // Nothing is drawn in the quiet zone.
    const starts = [...a.path.matchAll(/M(\d+) (\d+)h/g)].map(
      (m) => [Number(m[1]), Number(m[2])] as const,
    );
    expect(starts.every(([x, y]) => x >= QUIET_ZONE && y >= QUIET_ZONE)).toBe(
      true,
    );
    expect(
      starts.every(
        ([x, y]) => x < a.size - QUIET_ZONE && y < a.size - QUIET_ZONE,
      ),
    ).toBe(true);
  });
  test("a different value is a different code", () => {
    expect(qrPath("one").path).not.toBe(qrPath("two").path);
  });
});
