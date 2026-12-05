import { describe, expect, test } from "vitest";

import {
  type CredentialAction,
  credentialReducer,
  initialCredentialState,
  visibleSecret,
} from "@/registry/bases/radix/components/credential-logic";

const run = (...actions: CredentialAction[]) =>
  actions.reduce(credentialReducer, initialCredentialState);

describe("credential field state", () => {
  test("nothing is copyable before a reveal", () => {
    expect(visibleSecret(initialCredentialState, "known")).toBeUndefined();
  });

  test("a revealed fetched value is copyable while shown", () => {
    const s = run(
      { type: "reveal-start" },
      { type: "reveal-done", value: "s3cret" },
    );
    expect(s.shown).toBe(true);
    expect(visibleSecret(s, undefined)).toBe("s3cret");
  });

  test("hiding clears the fetched value so copy needs a new audited reveal", () => {
    const s = run(
      { type: "reveal-start" },
      { type: "reveal-done", value: "s3cret" },
      { type: "hide" },
    );
    expect(s.fetched).toBeUndefined();
    expect(visibleSecret(s, undefined)).toBeUndefined();
  });

  test("a known value is only exposed while shown", () => {
    expect(visibleSecret(run({ type: "show" }), "known")).toBe("known");
    expect(
      visibleSecret(run({ type: "show" }, { type: "hide" }), "known"),
    ).toBeUndefined();
  });

  test("a refused reveal stays hidden with the message", () => {
    const s = run(
      { type: "reveal-start" },
      { type: "reveal-failed", message: "No." },
    );
    expect(s).toMatchObject({ shown: false, pending: false, failure: "No." });
  });
});
