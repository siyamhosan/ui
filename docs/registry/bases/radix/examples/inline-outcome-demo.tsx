import {
  failed,
  InlineOutcome,
  noted,
  refused,
  succeeded,
} from "@/registry/bases/radix/components/inline-outcome";

export default function InlineOutcomeDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <InlineOutcome outcome={null} idle="Not emailed yet" />
      <InlineOutcome outcome={succeeded("Job 2 started")} />
      <InlineOutcome
        outcome={failed(new Error("Job 3 already uses this job ID."))}
      />
      <InlineOutcome outcome={refused("Nothing claimed. Slot 4 is taken.")} />
      <InlineOutcome outcome={noted("You manage no workspaces here.")} />
    </div>
  );
}
