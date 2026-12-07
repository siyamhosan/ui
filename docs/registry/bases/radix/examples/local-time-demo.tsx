import {
  LocalTime,
  LocalTimeRange,
} from "@/registry/bases/radix/components/local-time";

const START = "2026-05-01T18:00:00Z";
const END = "2026-05-01T20:30:00Z";
const NOW = new Date("2026-05-03T09:00:00Z");

export default function LocalTimeDemo() {
  return (
    <dl className="grid grid-cols-[8rem_1fr] gap-x-6 gap-y-2 text-sm">
      <dt className="text-muted-foreground">Date and time</dt>
      <dd>
        <LocalTime value={START} />
      </dd>
      <dt className="text-muted-foreground">Date</dt>
      <dd>
        <LocalTime value={START} format="date" />
      </dd>
      <dt className="text-muted-foreground">Time</dt>
      <dd>
        <LocalTime value={START} format="time" />
      </dd>
      <dt className="text-muted-foreground">Recent</dt>
      <dd>
        <LocalTime value={START} format="recent" now={NOW} />
      </dd>
      <dt className="text-muted-foreground">Tokyo</dt>
      <dd>
        <LocalTime value={START} timeZone="Asia/Tokyo" />
      </dd>
      <dt className="text-muted-foreground">Your zone</dt>
      <dd>
        <LocalTime value={START} timeZone="browser" />
      </dd>
      <dt className="text-muted-foreground">Range</dt>
      <dd>
        <LocalTimeRange start={START} end={END} />
      </dd>
      <dt className="text-muted-foreground">Missing</dt>
      <dd>
        <LocalTime value={null} fallback="Not scheduled" />
      </dd>
    </dl>
  );
}
