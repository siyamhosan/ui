import { RelativeTime } from "@/registry/bases/radix/components/relative-time";

const now = new Date("2026-03-14T12:00:00Z");

export default function RelativeTimeDemo() {
  return (
    <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-2 text-sm">
      <dt className="text-muted-foreground">Last edit</dt>
      <dd>
        <RelativeTime value="2026-03-14T11:40:00Z" now={now} />
      </dd>
      <dt className="text-muted-foreground">Published</dt>
      <dd>
        <RelativeTime value="2026-03-11T09:00:00Z" now={now} icon />
      </dd>
      <dt className="text-muted-foreground">Compact</dt>
      <dd>
        <RelativeTime value="2026-03-14T08:00:00Z" now={now} compact />
      </dd>
      <dt className="text-muted-foreground">Starts</dt>
      <dd>
        <RelativeTime value="2026-03-20T18:00:00Z" now={now} />
      </dd>
    </dl>
  );
}
