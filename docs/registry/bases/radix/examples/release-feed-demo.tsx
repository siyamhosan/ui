import { ReleaseFeed } from "@/registry/bases/radix/components/release-feed";

const releases = [
  {
    version: "2.5.0",
    pending: true,
    title: "Bracket editor",
    items: [
      {
        id: "a",
        type: "feature",
        title: "Drag teams between bracket slots",
        body: "Seeds update as you drop.",
      },
    ],
  },
  {
    version: "2.4.0",
    releasedAt: "2026-03-10T12:00:00Z",
    title: "Faster schedules",
    description: "Schedules build faster and handle venue conflicts.",
    items: [
      {
        id: "b",
        type: "feature",
        title: "Publish schedules to teams by email",
      },
      {
        id: "c",
        type: "improvement",
        title: "Venue conflicts are listed before you publish",
      },
      {
        id: "d",
        type: "fix",
        title: "Match times shifted by an hour in March",
      },
      { id: "e", type: "fix", title: "Duplicate team names are now rejected" },
    ],
  },
  {
    version: "2.3.2",
    releasedAt: "2026-02-21T12:00:00Z",
    items: [{ id: "f", type: "fix", title: "Export no longer times out" }],
  },
] as const;

export default function ReleaseFeedDemo() {
  return (
    <div className="max-h-96 w-full max-w-xl overflow-y-auto p-1">
      <ReleaseFeed releases={releases} />
    </div>
  );
}
