import { TaskCallout } from "@/registry/bases/radix/components/task-callout";

export default function TaskCalloutDemo() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <TaskCallout
        title="Final scores need approval"
        actionLabel="Publish final scores"
        href="#"
      >
        Round 4 ended 2 hours ago. Check the scores, then publish them.
      </TaskCallout>
      <TaskCallout
        compact
        title="3 teams have not checked in"
        actionLabel="Open check-in"
        href="#"
      >
        Check-in closes at 6 PM.
      </TaskCallout>
    </div>
  );
}
