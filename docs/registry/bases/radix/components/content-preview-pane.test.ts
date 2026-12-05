import { expect, test } from "vitest";

import {
  isValidEmail,
  testSendMessage,
} from "@/registry/bases/radix/components/content-preview-pane-logic";

test("isValidEmail", () => {
  expect(isValidEmail("ops@example.com")).toBe(true);
  expect(isValidEmail(" ops@example.com ")).toBe(true);
  expect(isValidEmail("ops@example")).toBe(false);
  expect(isValidEmail("ops example@x.io")).toBe(false);
  expect(isValidEmail("")).toBe(false);
});

test("testSendMessage", () => {
  expect(testSendMessage("idle", "a@b.co")).toBe("");
  expect(testSendMessage("sent", "a@b.co")).toBe("Test sent to a@b.co");
  expect(testSendMessage("failed", "a@b.co", "Mailbox full")).toBe(
    "Test failed: Mailbox full",
  );
});
