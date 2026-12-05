import { describe, expect, test } from "vitest";

import {
  closeAction,
  errorMessage,
  isSecondaryDisabled,
  isSubmitShortcut,
  pickMessage,
  resolveDetails,
  startBlocked,
} from "@/registry/bases/radix/components/form-overlay-logic";

describe("closeAction", () => {
  test("ignores while submitting or externally loading", () => {
    expect(closeAction({ inFlight: true, dirty: true })).toBe("ignore");
    expect(closeAction({ inFlight: false, loading: true })).toBe("ignore");
  });
  test("asks when dirty, closes when clean", () => {
    expect(closeAction({ inFlight: false, dirty: true })).toBe("confirm");
    expect(closeAction({ inFlight: false })).toBe("close");
  });
});

describe("errorMessage", () => {
  test("uses Error.message, else the fallback", () => {
    expect(errorMessage(new Error("nope"))).toBe("nope");
    expect(errorMessage(new Error(""))).toBe("Something went wrong.");
    expect(errorMessage("str", "x")).toBe("x");
  });
});

describe("pickMessage", () => {
  test("failure beats external, null when neither", () => {
    expect(pickMessage("a", "b")).toBe("a");
    expect(pickMessage(null, "b")).toBe("b");
    expect(pickMessage(null, undefined)).toBeNull();
  });
});

describe("isSubmitShortcut", () => {
  const e = (key: string, metaKey = false, ctrlKey = false) => ({
    key,
    metaKey,
    ctrlKey,
  });
  test("needs Enter plus Ctrl or Cmd", () => {
    expect(isSubmitShortcut(e("Enter", true))).toBe(true);
    expect(isSubmitShortcut(e("Enter", false, true))).toBe(true);
    expect(isSubmitShortcut(e("Enter"))).toBe(false);
    expect(isSubmitShortcut(e("a", true))).toBe(false);
  });
});

describe("resolveDetails", () => {
  test("passes a node through and calls a function with the result", () => {
    expect(resolveDetails("plain", undefined)).toBe("plain");
    expect(resolveDetails(undefined, 1)).toBeUndefined();
    expect(
      resolveDetails((r: { pw: string }) => `pw=${r.pw}`, { pw: "x" }),
    ).toBe("pw=x");
  });

  test("a function is not called before there is a result", () => {
    const details = (r: { organization: { name: string } }) =>
      r.organization.name;
    expect(resolveDetails(details, undefined)).toBeNull();
  });
});

describe("isSecondaryDisabled", () => {
  test("a secondary action (e.g. Save draft) stays available when the primary is blocked", () => {
    // Primary blocked (required fields empty) does not appear here: only the action's own flag and busy count.
    expect(isSecondaryDisabled({}, false)).toBe(false);
  });
  test("it is disabled while a submit is running or when it says so", () => {
    expect(isSecondaryDisabled({}, true)).toBe(true);
    expect(isSecondaryDisabled({ disabled: true }, false)).toBe(true);
  });
});

describe("startBlocked", () => {
  test("submitDisabled gates only the primary action", () => {
    expect(startBlocked("primary", true)).toBe(true);
    expect(startBlocked("secondary", true)).toBe(false);
    expect(startBlocked("primary", false)).toBe(false);
  });
});
