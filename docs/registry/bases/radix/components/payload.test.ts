import { expect, test } from "vitest";

import {
  headersText,
  prettyJson,
  REDACTED,
  redactValue,
} from "@/registry/bases/radix/components/payload-logic";

test("redacts nested sensitive keys and counts", () => {
  const r = redactValue({
    id: 1,
    auth: { Authorization: "Bearer x", ok: true },
    list: [{ apiKey: "k" }],
    password: null,
  });
  expect(r.count).toBe(2);
  expect(r.value).toEqual({
    id: 1,
    auth: { Authorization: REDACTED, ok: true },
    list: [{ apiKey: REDACTED }],
    password: null,
  });
});

test("prettyJson handles strings and bad input", () => {
  expect(prettyJson('{"a":1}')).toBe('{\n  "a": 1\n}');
  expect(prettyJson("not json")).toBe("not json");
  expect(prettyJson({ a: 1 })).toBe('{\n  "a": 1\n}');
});

test("headersText", () => {
  const h = [
    { name: "X-Id", value: "1" },
    { name: "Set-Cookie", value: "s=1" },
  ];
  expect(headersText(h, true)).toEqual({
    text: `X-Id: 1\nSet-Cookie: ${REDACTED}`,
    count: 1,
  });
  expect(headersText(h, false).text).toBe("X-Id: 1\nSet-Cookie: s=1");
});

import {
  isSensitiveKey,
  redactString,
} from "@/registry/bases/radix/components/payload-logic";

test("key matching is per segment: widened list, no false positives", () => {
  for (const k of [
    "private_key",
    "privateKey",
    "PrivateKey",
    "pin",
    "otp",
    "session",
    "sessionId",
    "ssn",
    "secret",
    "client_secret",
    "accessToken",
    "X-Api-Key",
    "APIKey",
    "password",
    "passwd",
    "Authorization",
    "Set-Cookie",
    "x-signature",
    "credentials",
  ]) {
    expect(isSensitiveKey(k)).toBe(true);
  }
  for (const k of [
    "passport",
    "bypass",
    "compass",
    "pinned",
    "spinner",
    "author",
    "motp",
    "tokenizer",
    "name",
    "id",
  ]) {
    expect(isSensitiveKey(k)).toBe(false);
  }
});

test("redacts header-shaped objects by their name", () => {
  const r = redactValue({
    headers: [
      { name: "Authorization", value: "Bearer abcdef" },
      { name: "Content-Type", value: "application/json" },
      { key: "X-Api-Key", value: "k_123" },
    ],
  });
  expect(r.count).toBe(2);
  expect(r.value).toEqual({
    headers: [
      { name: "Authorization", value: REDACTED },
      { name: "Content-Type", value: "application/json" },
      { key: "X-Api-Key", value: REDACTED },
    ],
  });
});

test("redacts tokens in URL query strings and userinfo", () => {
  const r = redactString(
    "https://x.test/cb?code=1&access_token=abc123&state=ok#frag",
  );
  expect(r.value).toBe(
    "https://x.test/cb?code=1&access_token=[redacted]&state=ok#frag",
  );
  expect(r.count).toBe(1);
  const u = redactString("https://bob:hunter2@host.test/path");
  expect(u.value).toBe("https://bob:[redacted]@host.test/path");
  expect(redactString("https://x.test/?passport=AB1&bypass=1").count).toBe(0);
});

test("redacts form bodies and bearer tokens inside text", () => {
  const r = redactString("password=hunter2&user=ann");
  expect(r.value).toBe("password=[redacted]&user=ann");
  const b = redactString(
    "sent Authorization-less call with Bearer eyJhbGci.x.y done",
  );
  expect(b.value).toBe(
    "sent Authorization-less call with Bearer [redacted] done",
  );
  expect(b.count).toBe(1);
});

test("redacts JSON embedded in strings, whole or partial", () => {
  const r = redactValue({
    raw: '{"user":"a","token":"t0k","nested":{"pin":"1234"}}',
    log: 'request body: {"password":"x","ok":true} sent',
  });
  expect(r.count).toBe(3);
  expect(JSON.parse((r.value as { raw: string }).raw)).toEqual({
    user: "a",
    token: REDACTED,
    nested: { pin: REDACTED },
  });
  expect((r.value as { log: string }).log).toBe(
    'request body: {"password":"[redacted]","ok":true} sent',
  );
});

test("is idempotent on already-redacted input and counts its markers", () => {
  const once = redactValue({ token: "t", url: "/a?secret=1" });
  const twice = redactValue(once.value);
  expect(twice.value).toEqual(once.value);
  expect(twice.count).toBe(1);
});

test("headersText redacts sensitive values in innocuous headers", () => {
  const h = [
    { name: "X-Callback", value: "https://x.test/?token=abc" },
    { name: "X-Id", value: "1" },
  ];
  expect(headersText(h, true)).toEqual({
    text: `X-Callback: https://x.test/?token=${REDACTED}\nX-Id: 1`,
    count: 1,
  });
});

test("custom RegExp and function matchers still work", () => {
  expect(redactValue({ foo: 1, bar: 2 }, /foo/).count).toBe(1);
  expect(redactValue({ foo: 1, bar: 2 }, (k) => k === "bar").count).toBe(1);
});
