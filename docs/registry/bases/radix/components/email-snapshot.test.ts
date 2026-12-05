import { expect, test } from "vitest";

import {
  availableTabs,
  htmlToText,
  snapshotCsp,
  snapshotSrcDoc,
} from "@/registry/bases/radix/components/email-snapshot-logic";

test("srcdoc carries a CSP and the body", () => {
  const d = snapshotSrcDoc("<p>Hi</p>");
  expect(d).toContain("Content-Security-Policy");
  expect(d).toContain("default-src 'none'");
  expect(d).toContain("<p>Hi</p>");
});

test("htmlToText strips tags and styles", () => {
  expect(htmlToText("<style>p{}</style><p>Hello&nbsp;you</p><p>Bye</p>")).toBe(
    "Hello you\nBye",
  );
});

test("availableTabs", () => {
  expect(availableTabs({})).toEqual([]);
  expect(availableTabs({ html: "<p/>", headers: [{}] })).toEqual([
    "html",
    "text",
    "headers",
  ]);
  expect(availableTabs({ text: "x" })).toEqual(["text"]);
});

import { snapshotEmptyCopy } from "@/registry/bases/radix/components/email-snapshot-logic";

test("empty copy distinguishes masked from missing", () => {
  expect(snapshotEmptyCopy({}).title).toBe("No snapshot stored");
  expect(snapshotEmptyCopy({ masked: true }).title).toBe("Content masked");
  expect(snapshotEmptyCopy({ emptyLabel: "Hidden" }).title).toBe("Hidden");
});

test("remote images are blocked by default so a preview does not phone home", () => {
  const d = snapshotSrcDoc("<img src='https://t.example/pixel.gif'>");
  expect(d).toContain("img-src data:;");
  expect(snapshotCsp()).not.toContain("https:");
});

test("remote images load only when asked for", () => {
  expect(snapshotSrcDoc("<p/>", { remoteImages: true })).toContain(
    "img-src data: https:;",
  );
});
