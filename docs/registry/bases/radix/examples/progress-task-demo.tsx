import { ProgressTask } from "@/registry/bases/radix/components/progress-task";
import { Button } from "@/registry/bases/radix/ui/button";

export default function ProgressTaskDemo() {
  return (
    <div className="grid w-full max-w-3xl items-start gap-4 sm:grid-cols-2">
      <ProgressTask
        title="Publishing schedule"
        description="Sending match times to 32 teams."
        status="running"
        percent={60}
        steps={[
          { id: "1", label: "Validate fixtures", state: "done" },
          {
            id: "2",
            label: "Notify teams",
            state: "running",
            detail: "19 of 32",
          },
          { id: "3", label: "Update public page", state: "pending" },
        ]}
        actions={
          <Button size="sm" variant="outline">
            Cancel
          </Button>
        }
      />
      <ProgressTask
        title="Export results"
        status="failed"
        percent={35}
        steps={[
          { id: "1", label: "Collect matches", state: "done" },
          {
            id: "2",
            label: "Build file",
            state: "failed",
            detail: "Timed out after 30 seconds",
          },
        ]}
      />
    </div>
  );
}
