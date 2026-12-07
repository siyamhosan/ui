import { describe, expect, it } from "vitest";

import {
  allowOnceActive,
  beforeUnloadHandler,
  dirtySummary,
  isSaveShortcut,
  leaveDecision,
  shouldInterceptLink,
} from "@/registry/bases/radix/components/leave-guard-logic";

const key = (o: Partial<Parameters<typeof isSaveShortcut>[0]>) => ({
  key: "s",
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...o,
});

describe("isSaveShortcut", () => {
  it("accepts Ctrl+S and Cmd+S only", () => {
    expect(isSaveShortcut(key({ ctrlKey: true }))).toBe(true);
    expect(isSaveShortcut(key({ metaKey: true, key: "S" }))).toBe(true);
    expect(isSaveShortcut(key({}))).toBe(false);
    expect(isSaveShortcut(key({ ctrlKey: true, shiftKey: true }))).toBe(false);
    expect(isSaveShortcut(key({ ctrlKey: true, key: "a" }))).toBe(false);
  });
});

describe("leave guard", () => {
  it("asks only when dirty", () => {
    expect(leaveDecision(true)).toBe("ask");
    expect(leaveDecision(false)).toBe("proceed");
  });
  it("blocks unload only when dirty", () => {
    let prevented = 0;
    const e = {
      preventDefault: () => prevented++,
      returnValue: undefined as unknown,
    };
    beforeUnloadHandler(false)(e);
    expect(prevented).toBe(0);
    beforeUnloadHandler(true)(e);
    expect(prevented).toBe(1);
    expect(e.returnValue).toBe("");
  });
  it("words the summary", () => {
    expect(dirtySummary()).toBe("Unsaved changes");
    expect(dirtySummary(1)).toBe("1 unsaved change");
    expect(dirtySummary(3)).toBe("3 unsaved changes");
  });
});

describe("shouldInterceptLink", () => {
  const click = {
    defaultPrevented: false,
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
  };
  const here = { href: "https://app.test/teams/new" };
  const to = (href: string, extra = {}) => ({ href, ...extra });

  it("holds back a plain in-app navigation", () => {
    expect(shouldInterceptLink(click, to("https://app.test/teams"), here)).toBe(
      true,
    );
  });
  it("lets modified, middle and prevented clicks through", () => {
    const url = to("https://app.test/teams");
    expect(shouldInterceptLink({ ...click, metaKey: true }, url, here)).toBe(
      false,
    );
    expect(shouldInterceptLink({ ...click, ctrlKey: true }, url, here)).toBe(
      false,
    );
    expect(shouldInterceptLink({ ...click, shiftKey: true }, url, here)).toBe(
      false,
    );
    expect(shouldInterceptLink({ ...click, button: 1 }, url, here)).toBe(false);
    expect(
      shouldInterceptLink({ ...click, defaultPrevented: true }, url, here),
    ).toBe(false);
  });
  it("ignores new-tab, download, other-origin, mailto and same-page links", () => {
    expect(
      shouldInterceptLink(
        click,
        to("https://app.test/a", { target: "_blank" }),
        here,
      ),
    ).toBe(false);
    expect(
      shouldInterceptLink(
        click,
        to("https://app.test/a", { hasDownload: true }),
        here,
      ),
    ).toBe(false);
    expect(shouldInterceptLink(click, to("https://other.test/a"), here)).toBe(
      false,
    );
    expect(shouldInterceptLink(click, to("mailto:a@b.c"), here)).toBe(false);
    expect(
      shouldInterceptLink(click, to("https://app.test/teams/new#x"), here),
    ).toBe(false);
  });
  it("treats a changed query as a navigation", () => {
    expect(
      shouldInterceptLink(click, to("https://app.test/teams/new?step=2"), here),
    ).toBe(true);
  });
});

describe("allowOnceActive", () => {
  it("is active shortly after arming and lapses", () => {
    expect(allowOnceActive(null, 100)).toBe(false);
    expect(allowOnceActive(100, 1000)).toBe(true);
    expect(allowOnceActive(100, 5000)).toBe(false);
  });
});
