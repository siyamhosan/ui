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
      <InlineOutcome outcome={succeeded("Match 2 started")} />
      <InlineOutcome
        outcome={failed(new Error("Match 3 already uses this match ID."))}
      />
      <InlineOutcome outcome={refused("Nothing claimed. Seat 4 is taken.")} />
      <InlineOutcome outcome={noted("You run no groups here.")} />
    </div>
  );
}
