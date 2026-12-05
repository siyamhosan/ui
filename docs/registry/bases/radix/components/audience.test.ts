import { expect, test } from "vitest";

import {
  audienceStatus,
  recipientText,
  sampleText,
} from "@/registry/bases/radix/components/audience-logic";

test("status precedence", () => {
  const p = { count: 3 };
  expect(audienceStatus({})).toBe("none");
  expect(audienceStatus({ preview: p, previewing: true })).toBe("loading");
  expect(audienceStatus({ preview: p, error: "x" })).toBe("error");
  expect(audienceStatus({ preview: p, stale: true })).toBe("stale");
  expect(audienceStatus({ preview: { count: 3, blocked: "no" } })).toBe(
    "blocked",
  );
  expect(audienceStatus({ preview: { count: 0 } })).toBe("empty");
  expect(audienceStatus({ preview: p })).toBe("ready");
});

test("text helpers", () => {
  expect(recipientText(1)).toBe("1 recipient");
  expect(recipientText(1280)).toBe("1,280 recipients");
  expect(sampleText([{ label: "Ann" }, { label: "Bob" }], 5)).toBe(
    "Ann, Bob and 3 more",
  );
  expect(sampleText([{ label: "Ann" }], 1)).toBe("Ann");
  expect(sampleText([], 0)).toBe("");
});
