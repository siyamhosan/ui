import { expect, test } from "vitest";

import {
  resolveVideoStatus,
  showsChrome,
  VIDEO_STATUS,
} from "@/registry/bases/radix/components/video-tile-logic";

test("only live-ish statuses show media", () => {
  const withMedia = Object.entries(VIDEO_STATUS)
    .filter(([, v]) => v.showMedia)
    .map(([k]) => k)
    .sort();
  expect(withMedia).toEqual(["idle", "live", "recording"]);
});

test("pulse is reserved for live and recording", () => {
  const pulsing = Object.entries(VIDEO_STATUS)
    .filter(([, v]) => v.pulse)
    .map(([k]) => k)
    .sort();
  expect(pulsing).toEqual(["live", "recording"]);
});

test("a custom label and tone keep the status behaviour", () => {
  const armed = resolveVideoStatus("idle", {
    label: " Armed ",
    tone: "warning",
  });
  expect(armed.label).toBe("Armed");
  expect(armed.tone).toBe("warning");
  expect(armed.showMedia).toBe(true);
  expect(armed.pulse).toBe(false);
  const live = resolveVideoStatus("live", { label: "" });
  expect(live.label).toBe("Live");
  expect(live.pulse).toBe(true);
  expect(resolveVideoStatus("offline").label).toBe("No signal");
});

test("chrome none hides the overlay chips", () => {
  expect(showsChrome(undefined)).toBe(true);
  expect(showsChrome("full")).toBe(true);
  expect(showsChrome("none")).toBe(false);
});
