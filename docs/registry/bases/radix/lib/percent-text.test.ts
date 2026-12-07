import { describe, expect, test } from "vitest";

import {
  percentText,
  wholePercentText,
} from "@/registry/bases/radix/lib/percent-text";

describe("percentText", () => {
  test("keeps small rates visible and says so without a rate", () => {
    expect(percentText(0.025)).toBe("2.5%");
    expect(percentText(0.0005)).toBe("0.05%");
    expect(percentText(null)).toBe("—");
  });
});

describe("wholePercentText", () => {
  test("rounds to whole percent, keeping small non-zero shares visible", () => {
    expect(wholePercentText(0.154)).toBe("15%");
    expect(wholePercentText(1)).toBe("100%");
    expect(wholePercentText(0)).toBe("0%");
    expect(wholePercentText(0.003)).toBe("<1%");
    expect(wholePercentText(0.996)).toBe("99%");
  });
});
