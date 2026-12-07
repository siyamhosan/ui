import { Callout } from "@/registry/bases/radix/components/callout";
import { Button } from "@/registry/bases/radix/ui/button";

export default function CalloutDemo() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <Callout tone="info" title="Sign-ups close in 2 days">
        Members can still edit their details until Friday 18:00.
      </Callout>
      <Callout tone="success" title="Schedule published" dismissible>
        All 12 deploys are visible to the team.
      </Callout>
      <Callout
        tone="warning"
        title="3 projects have no owner"
        action={
          <Button size="sm" variant="outline">
            Review projects
          </Button>
        }
      >
        They will be skipped when reports are generated.
      </Callout>
      <Callout tone="error" compact title="Mail queue is stalled.">
        Messages are not being sent.
      </Callout>
    </div>
  );
}
