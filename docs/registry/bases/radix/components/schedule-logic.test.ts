import { describe, expect, test } from "vitest";

import {
  axisTicks,
  clockLabel,
  crowdedWindows,
  dayAxis,
  dayAxisMarks,
  dayAxisPercent,
  dayMinutes,
  dayPhase,
  findConflicts,
  nowPercent,
  overlappingIds,
  placeOnDayAxis,
  placeSpans,
  skyGradient,
  skyMarker,
  skyStops,
  spanDuration,
  timeSpanText,
} from "@/registry/bases/radix/components/schedule-logic";

const W0 = "2026-11-03T00:00:00Z";
const W1 = "2026-11-04T00:00:00Z";
const span = (id: string, a: string, b: string) => ({
  id,
  startsAt: `2026-11-03T${a}:00Z`,
  endsAt: `2026-11-03T${b}:00Z`,
});

describe("findConflicts", () => {
  test("a pair running together is not flagged by default", () => {
    const c = findConflicts([
      span("a", "10:00", "12:00"),
      span("b", "11:00", "13:00"),
      span("c", "13:00", "14:00"),
    ]);
    expect(c.size).toBe(0);
  });
  test("a lower threshold still flags any overlapping pair", () => {
    const c = findConflicts(
      [
        span("a", "10:00", "12:00"),
        span("b", "11:00", "13:00"),
        span("c", "13:00", "14:00"),
      ],
      2,
    );
    expect([...c].sort()).toEqual(["a", "b"]);
  });
  test("a staggered pair is fine; three at once are flagged", () => {
    const pair = [span("a", "15:00", "15:40"), span("b", "15:30", "16:10")];
    expect(findConflicts(pair).size).toBe(0);
    const three = [
      span("a", "17:10", "17:50"),
      span("b", "17:40", "18:20"),
      span("c", "17:30", "18:00"),
      span("d", "18:20", "19:00"),
    ];
    expect([...findConflicts(three)].sort()).toEqual(["a", "b", "c"]);
  });
  test("touching edges are not a conflict", () => {
    expect(
      findConflicts(
        [span("a", "10:00", "11:00"), span("b", "11:00", "12:00")],
        2,
      ).size,
    ).toBe(0);
  });
});

describe("placeSpans", () => {
  test("percent offsets and stacking", () => {
    const [a, b] = placeSpans(
      [span("a", "06:00", "12:00"), span("b", "09:00", "10:00")],
      W0,
      W1,
    );
    expect(a).toMatchObject({ id: "a", left: 25, width: 25, row: 0 });
    expect(b?.row).toBe(1);
  });
  test("clips to the window and drops outside spans", () => {
    const placed = placeSpans(
      [
        {
          id: "x",
          startsAt: "2026-11-02T22:00:00Z",
          endsAt: "2026-11-03T02:00:00Z",
        },
        {
          id: "gone",
          startsAt: "2026-11-05T01:00:00Z",
          endsAt: "2026-11-05T02:00:00Z",
        },
      ],
      W0,
      W1,
    );
    expect(placed).toHaveLength(1);
    expect(placed[0]).toMatchObject({ left: 0, clippedStart: true });
  });
  test("reuses a row once the previous span ended", () => {
    const placed = placeSpans(
      [span("a", "01:00", "02:00"), span("b", "03:00", "04:00")],
      W0,
      W1,
    );
    expect(placed.map((p) => p.row)).toEqual([0, 0]);
  });
});

describe("nowPercent / axisTicks", () => {
  test("now inside and outside", () => {
    expect(nowPercent(Date.parse("2026-11-03T12:00:00Z"), W0, W1)).toBe(50);
    expect(nowPercent(Date.parse("2026-11-05T00:00:00Z"), W0, W1)).toBeNull();
  });
  test("24h window gets 3h ticks", () => {
    const t = axisTicks(W0, W1, "UTC");
    expect(t).toHaveLength(9);
    expect(t[1]?.percent).toBeCloseTo(12.5);
  });
  test("ticks sit on local clock hours of the zone", () => {
    // Asia/Kolkata is UTC+5:30: the first 3h tick is 06:00 local = 00:30Z.
    const t = axisTicks(W0, W1, "Asia/Kolkata");
    expect(new Date(t[0]?.atMs ?? 0).toISOString()).toBe(
      "2026-11-03T00:30:00.000Z",
    );
    expect(t[0]?.percent).toBeCloseTo((0.5 / 24) * 100);
    expect(t).toHaveLength(8);
  });
  test("a 30-day window stays within the tick cap, on local midnights", () => {
    const t = axisTicks(
      "2026-11-01T00:00:00Z",
      "2026-12-01T00:00:00Z",
      "Asia/Dhaka",
    );
    expect(t.length).toBeLessThanOrEqual(9);
    expect(t.length).toBeGreaterThan(2);
    for (const tick of t) {
      const local = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(tick.atMs);
      expect(local).toBe("00:00");
    }
  });
  test("ticks across a DST change stay on local hours", () => {
    // US clocks fall back on 2026-11-01.
    const t = axisTicks(
      "2026-10-31T04:00:00Z",
      "2026-11-03T05:00:00Z",
      "America/New_York",
    );
    expect(t.length).toBeLessThanOrEqual(9);
    for (const tick of t) {
      const h = Number(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "America/New_York",
          hour: "numeric",
          hourCycle: "h23",
        }).format(tick.atMs),
      );
      expect(h % 12).toBe(0);
    }
  });
  test("empty for a bad window", () => {
    expect(axisTicks(W1, W0, "UTC")).toEqual([]);
  });
});

describe("overlappingIds / spanDuration", () => {
  const a = {
    id: "a",
    startsAt: "2026-11-03T10:00:00Z",
    endsAt: "2026-11-03T11:30:00Z",
  };
  const b = {
    id: "b",
    startsAt: "2026-11-03T11:00:00Z",
    endsAt: "2026-11-03T12:00:00Z",
  };
  const c = {
    id: "c",
    startsAt: "2026-11-03T11:30:00Z",
    endsAt: "2026-11-03T12:00:00Z",
  };
  test("names only the spans that really overlap", () => {
    expect(overlappingIds([a, b, c], "a")).toEqual(["b"]);
    expect(overlappingIds([a, b, c], "c")).toEqual(["b"]);
    expect(overlappingIds([a, b, c], "missing")).toEqual([]);
  });
  test("formats durations", () => {
    expect(spanDuration(a)).toBe("1 h 30 min");
    expect(spanDuration(c)).toBe("30 min");
    expect(
      spanDuration({
        id: "x",
        startsAt: a.startsAt,
        endsAt: "2026-11-03T12:00:00Z",
      }),
    ).toBe("2 h");
    expect(spanDuration({ ...a, endsAt: a.startsAt })).toBe("");
  });
});

describe("time-of-day axis", () => {
  const m = (from: number, to: number) => ({ from, to });
  // 3:00–3:40 PM and 3:30–4:10 PM overlap; 5:10–5:50 PM is after an empty hour.
  const afternoon = [m(900, 940), m(930, 970), m(1030, 1070)];

  test("a span's minutes of the day on the event clock, past midnight too", () => {
    const at = (iso: string, endIso: string) =>
      dayMinutes({ id: "x", startsAt: iso, endsAt: endIso }, "Asia/Dhaka");
    expect(at("2026-11-03T09:00:00Z", "2026-11-03T09:40:00Z")).toEqual(
      m(900, 940),
    );
    expect(at("2026-11-03T17:30:00Z", "2026-11-03T18:30:00Z")).toEqual(
      m(1410, 1470),
    );
  });

  test("covers only first start to last end, rounded to 15 minutes", () => {
    expect(dayAxis([m(900, 940), m(930, 970)])).toEqual({
      segments: [m(900, 975)],
      breakMin: 20,
      total: 75,
    });
  });

  test("an empty stretch over 30 minutes becomes a break", () => {
    expect(dayAxis(afternoon)).toEqual({
      segments: [m(900, 975), m(1020, 1080)],
      breakMin: 20,
      total: 155,
    });
  });

  test("a short gap stays on the axis", () => {
    expect(dayAxis([m(900, 940), m(960, 1000)])?.segments).toEqual([
      m(900, 1005),
    ]);
  });

  test("no spans: no axis", () => {
    expect(dayAxis([])).toBeNull();
  });

  test("positions skip the break", () => {
    const axis = dayAxis(afternoon);
    if (!axis) throw new Error("axis");
    expect(dayAxisPercent(900, axis)).toBe(0);
    expect(dayAxisPercent(975, axis)).toBeCloseTo((75 / 155) * 100);
    // Inside a break: in proportion across the marker.
    expect(dayAxisPercent(1000, axis)).toBeCloseTo(
      ((75 + (25 / 45) * 20) / 155) * 100,
    );
    expect(dayAxisPercent(1020, axis)).toBeCloseTo((95 / 155) * 100);
    expect(dayAxisPercent(1080, axis)).toBe(100);
  });

  test("ticks on whole hours and segment starts; a marker per break", () => {
    const axis = dayAxis(afternoon);
    if (!axis) throw new Error("axis");
    const marks = dayAxisMarks(axis);
    expect(marks.ticks.map((t) => t.minute)).toEqual([900, 960, 1020, 1080]);
    expect(marks.breaks).toHaveLength(1);
    expect(marks.breaks[0]?.percent).toBeCloseTo((85 / 155) * 100);
    expect(marks.breaks[0]?.width).toBeCloseTo((20 / 155) * 100);
  });

  test("overlapping spans stack; bars sit on the trimmed axis", () => {
    const axis = dayAxis(afternoon);
    if (!axis) throw new Error("axis");
    const placed = placeOnDayAxis(
      [
        { id: "a", ...m(900, 940) },
        { id: "b", ...m(930, 970) },
        { id: "c", ...m(1030, 1070) },
      ],
      axis,
    );
    expect(placed.map((p) => [p.id, p.row])).toEqual([
      ["a", 0],
      ["b", 1],
      ["c", 0],
    ]);
    expect(placed[2]?.left).toBeCloseTo((105 / 155) * 100);
    expect(placed[2]?.width).toBeCloseTo((40 / 155) * 100);
  });

  test("clock labels on the 12-hour clock", () => {
    expect(clockLabel(900)).toBe("3:00 PM");
    expect(clockLabel(0)).toBe("12:00 AM");
    expect(clockLabel(720)).toBe("12:00 PM");
    expect(clockLabel(1470)).toBe("12:30 AM");
    expect(clockLabel(1035)).toBe("5:15 PM");
  });
});

describe("crowdedWindows", () => {
  const staggered = [
    span("a", "15:00", "15:40"),
    span("b", "15:30", "16:10"),
    span("c", "17:10", "17:50"),
    span("d", "17:40", "18:20"),
    span("e", "17:30", "18:00"),
  ];

  test("the most at once, and where 3 or more run together", () => {
    expect(crowdedWindows(staggered, 3)).toEqual({
      peak: 3,
      windows: [
        {
          from: Date.parse("2026-11-03T17:40:00Z"),
          to: Date.parse("2026-11-03T17:50:00Z"),
          count: 3,
          ids: ["c", "d", "e"],
        },
      ],
    });
  });

  test("a staggered pair is not crowded", () => {
    expect(crowdedWindows(staggered.slice(0, 2), 3)).toEqual({
      peak: 2,
      windows: [],
    });
  });

  test("touching edges do not add up; one window spans a run of crowding", () => {
    const run = [
      span("a", "10:00", "12:00"),
      span("b", "10:00", "12:00"),
      span("c", "10:00", "11:00"),
      span("d", "11:00", "12:00"),
      span("e", "12:00", "13:00"),
    ];
    const { peak, windows } = crowdedWindows(run, 3);
    expect(peak).toBe(3);
    expect(windows).toEqual([
      {
        from: Date.parse("2026-11-03T10:00:00Z"),
        to: Date.parse("2026-11-03T12:00:00Z"),
        count: 3,
        ids: ["a", "b", "c", "d"],
      },
    ]);
  });

  test("nothing scheduled", () => {
    expect(crowdedWindows([], 3)).toEqual({ peak: 0, windows: [] });
  });
});

describe("timeSpanText", () => {
  test("a shared AM / PM is said once", () => {
    expect(timeSpanText("5:10 PM", "5:40 PM")).toBe("5:10–5:40 PM");
    expect(timeSpanText("11:30 AM", "12:10 PM")).toBe("11:30 AM–12:10 PM");
    expect(timeSpanText("17:10", "17:40")).toBe("17:10–17:40");
    // As Intl writes it: a narrow no-break space before PM.
    expect(timeSpanText("5:10\u202fPM", "5:40\u202fPM")).toBe(
      "5:10–5:40\u202fPM",
    );
  });
});

describe("time-of-day lighting", () => {
  test("night, sunrise, daylight and sunset at fixed hours", () => {
    expect(dayPhase(0)).toBe("night");
    expect(dayPhase(4 * 60 + 59)).toBe("night");
    expect(dayPhase(5 * 60)).toBe("sunrise");
    expect(dayPhase(6 * 60 + 59)).toBe("sunrise");
    expect(dayPhase(7 * 60)).toBe("day");
    expect(dayPhase(16 * 60 + 59)).toBe("day");
    expect(dayPhase(17 * 60)).toBe("sunset");
    expect(dayPhase(19 * 60)).toBe("night");
    // Past midnight (a span running late) wraps to the next day.
    expect(dayPhase(24 * 60 + 6 * 60)).toBe("sunrise");
  });

  test("markers at sunrise, noon, sunset and midnight only", () => {
    expect(skyMarker(360)).toBe("sunrise");
    expect(skyMarker(720)).toBe("noon");
    expect(skyMarker(1080)).toBe("sunset");
    expect(skyMarker(0)).toBe("midnight");
    expect(skyMarker(1440)).toBe("midnight");
    expect(skyMarker(780)).toBeNull();
  });

  test("stops follow each range's own clock time, hour by hour", () => {
    // 4:00–8:00 PM over the whole axis.
    expect(
      skyStops([{ fromPercent: 0, toPercent: 100, from: 960, to: 1200 }]),
    ).toEqual([
      { percent: 0, phase: "day" },
      { percent: 25, phase: "sunset" },
      { percent: 50, phase: "sunset" },
      { percent: 75, phase: "night" },
      { percent: 100, phase: "night" },
    ]);
  });

  test("a cut-out stretch: each segment keeps its own hours", () => {
    expect(
      skyStops([
        { fromPercent: 0, toPercent: 40, from: 360, to: 420 },
        { fromPercent: 60, toPercent: 100, from: 1080, to: 1110 },
      ]),
    ).toEqual([
      { percent: 0, phase: "sunrise" },
      { percent: 40, phase: "day" },
      { percent: 60, phase: "sunset" },
      { percent: 100, phase: "sunset" },
    ]);
  });

  test("a CSS gradient from the stops, on the sky tokens", () => {
    expect(
      skyGradient([
        { percent: 0, phase: "night" },
        { percent: 50.5, phase: "day" },
      ]),
    ).toBe(
      "linear-gradient(to right, var(--sky-night) 0%, var(--sky-day) 50.5%)",
    );
    expect(skyGradient([])).toBeUndefined();
  });
});
