import { expect, test } from "vitest";

import {
  availableTabs,
  emailCsp,
  emailSrcDoc,
  htmlToText,
} from "@/registry/bases/radix/components/email-preview-logic";

test("srcdoc carries a CSP and the body", () => {
  const d = emailSrcDoc("<p>Hi</p>");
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

import { emailEmptyCopy } from "@/registry/bases/radix/components/email-preview-logic";

test("empty copy distinguishes masked from missing", () => {
  expect(emailEmptyCopy({}).title).toBe("No message");
  expect(emailEmptyCopy({ masked: true }).title).toBe("Content masked");
  expect(emailEmptyCopy({ emptyLabel: "Hidden" }).title).toBe("Hidden");
});

test("remote images are blocked by default so a preview does not phone home", () => {
  const d = emailSrcDoc("<img src='https://t.example/pixel.gif'>");
  expect(d).toContain("img-src data:;");
  expect(emailCsp()).not.toContain("https:");
});

test("remote images load only when asked for", () => {
  expect(emailSrcDoc("<p/>", { remoteImages: true })).toContain(
    "img-src data: https:;",
  );
});
