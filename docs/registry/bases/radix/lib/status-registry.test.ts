import { describe, expect, test } from "vitest";

import {
  appBadge,
  appStatus,
} from "@/registry/bases/radix/lib/status-registry";

const TONES = ["success", "warning", "error", "info", "neutral"];

describe("appStatus", () => {
  test("every status maps to one of the 5 tones", () => {
    for (const [domain, statuses] of Object.entries(appStatus.map)) {
      for (const [status, tone] of Object.entries(statuses)) {
        expect(TONES, `${domain}.${status}`).toContain(tone);
      }
    }
  });
  test("new domains resolve", () => {
    expect(appStatus.tone("member", "suspended")).toBe("error");
    expect(appStatus.tone("account", "disabled")).toBe("error");
    expect(appStatus.tone("session", "complete")).toBe("success");
    expect(appStatus.tone("groupPlan", "proposed")).toBe("info");
    expect(appStatus.tone("eventVisibility", "public")).toBe("success");
    expect(appStatus.tone("eventMode", "closed")).toBe("neutral");
  });
  test("unknown falls back to neutral", () => {
    expect(appStatus.tone("account", "zzz")).toBe("neutral");
    expect(appStatus.tone("nope" as never, "x")).toBe("neutral");
  });
});

describe("appStatus for the app flows", () => {
  test("keeps the tones real pages already use", () => {
    expect(appStatus.tone("event", "live")).toBe("success");
    expect(appStatus.tone("registration", "approved")).toBe("success");
    expect(appStatus.tone("member", "suspended")).toBe("error");
  });

  test("event lifecycle uses the status labels and the same tone for live", () => {
    const labels = ["draft", "live", "paused", "finished", "archived"].map(
      (s) => appBadge("eventLifecycle", s).label,
    );
    expect(labels).toEqual(["Draft", "Live", "Paused", "Finished", "Archived"]);
    expect(appStatus.tone("eventLifecycle", "live")).toBe(
      appStatus.tone("event", "live"),
    );
    expect(appStatus.tone("eventLifecycle", "paused")).toBe("warning");
  });

  test("Live looks different from Finished, and only Live pulses", () => {
    expect(appStatus.tone("eventLifecycle", "live")).not.toBe(
      appStatus.tone("eventLifecycle", "finished"),
    );
    expect(appBadge("eventLifecycle", "live").live).toBe(true);
    for (const s of ["draft", "paused", "finished", "archived"])
      expect(appBadge("eventLifecycle", s).live).toBeUndefined();
    expect(appBadge("outboxEmail", "sent").live).toBeUndefined();
  });

  test("Outbox emails: failed is an error, sent a success", () => {
    expect(appStatus.tone("outboxEmail", "failed")).toBe("error");
    expect(appStatus.tone("outboxEmail", "sent")).toBe("info");
    expect(appStatus.tone("outboxEmail", "delivered")).toBe("success");
    expect(appStatus.tone("outboxEmail", "waiting")).toBe("info");
    expect(appBadge("outboxEmail", "waiting").label).toBe("Waiting");
  });

  test("reschedule requests and camera logins say it in plain words", () => {
    expect(appBadge("rescheduleRequest", "open").label).toBe("To decide");
    expect(appBadge("rescheduleRequest", "moved").label).toBe("Team moved");
    expect(appBadge("cameraLogin", "ready").label).toBe("Ready");
    expect(appStatus.tone("cameraLogin", "ready")).toBe("success");
    expect(appStatus.tone("cameraLogin", "none")).toBe("error");
    // A camera login is made, off or missing: whether it was emailed is not a state.
    expect(appStatus.tone("cameraLogin", "unsent")).toBe("neutral");
    expect(appStatus.tone("cameraLogin", "sent")).toBe("neutral");
  });

  test("announcements, visibility and role access", () => {
    expect(appStatus.tone("announcement", "published")).toBe("success");
    expect(appBadge("visibility", "hidden").label).toBe("Not visible");
    expect(appBadge("stageAccess", "acts").label).toBe(
      "This role does the work",
    );
  });

  test("an unknown status is neutral and labelled in plain words", () => {
    const badge = appBadge("outboxEmail", "on_fire");
    expect(appStatus.tone("outboxEmail", "on_fire")).toBe("neutral");
    expect(badge.label).toBe("On fire");
  });
});
