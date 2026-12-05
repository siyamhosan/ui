import {
  DisabledReason,
  ReasonButton,
} from "@/registry/bases/radix/components/disabled-reason";
import { Button } from "@/registry/bases/radix/ui/button";

export default function DisabledReasonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ReasonButton reason="Add at least one page to publish.">
        Publish site
      </ReasonButton>
      <ReasonButton kbd="S">Save</ReasonButton>
      <DisabledReason reason="Only owners can delete a project.">
        <Button variant="danger-soft" disabled>
          Delete project
        </Button>
      </DisabledReason>
    </div>
  );
}
