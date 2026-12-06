import { ActivityTimeline } from "@/registry/bases/radix/components/activity-timeline";

const now = new Date("2026-06-10T15:00:00Z");

export default function ActivityTimelineDemo() {
  return (
    <div className="max-h-[420px] w-full max-w-md overflow-y-auto">
      <ActivityTimeline
        now={now}
        events={[
          {
            id: "1",
            at: "2026-06-10T14:20:00Z",
            actor: "Alex",
            action: "approved",
            target: "Invoice #1042",
            tone: "success",
          },
          {
            id: "2",
            at: "2026-06-10T09:05:00Z",
            actor: "Sam",
            action: "uploaded a file",
            detail: "logo.png, 24 KB",
          },
          {
            id: "3",
            at: "2026-06-09T17:40:00Z",
            actor: "Jordan",
            action: "changed the due date of",
            target: "Q3 launch plan",
            tone: "warning",
          },
          {
            id: "4",
            at: "2026-06-09T08:00:00Z",
            action: "Nightly export finished",
            tone: "info",
          },
          { id: "5", action: "Imported 42 contacts" },
        ]}
        highlightId="3"
        highlightLabel="Changed"
      />
    </div>
  );
}
