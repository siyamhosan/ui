import { Callout } from "@/registry/bases/radix/components/callout";
import { Button } from "@/registry/bases/radix/ui/button";

export default function CalloutDemo() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <Callout tone="info" title="Registration closes in 2 days">
        Teams can still edit rosters until Friday 18:00.
      </Callout>
      <Callout tone="success" title="Schedule published" dismissible>
        All 12 matches are visible to teams.
      </Callout>
      <Callout
        tone="warning"
        title="3 teams have no roster"
        action={
          <Button size="sm" variant="outline">
            Review teams
          </Button>
        }
      >
        They will be skipped when matches are generated.
      </Callout>
      <Callout tone="error" compact title="Mail queue is stalled.">
        Messages are not being sent.
      </Callout>
    </div>
  );
}
