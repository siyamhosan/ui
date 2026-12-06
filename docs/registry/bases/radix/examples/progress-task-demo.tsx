import { ProgressTask } from "@/registry/bases/radix/components/progress-task";
import { Button } from "@/registry/bases/radix/ui/button";

export default function ProgressTaskDemo() {
  return (
    <div className="grid w-full max-w-3xl items-start gap-4 sm:grid-cols-2">
      <ProgressTask
        title="Deploying to production"
        status="running"
        percent={60}
        steps={[
          { id: "1", label: "Install dependencies", state: "done" },
          {
            id: "2",
            label: "Build",
            state: "running",
            detail: "142 of 230 modules",
          },
          { id: "3", label: "Upload assets", state: "pending" },
        ]}
        actions={
          <Button size="sm" variant="outline">
            Cancel
          </Button>
        }
      />
      <ProgressTask
        title="Export to CSV"
        status="failed"
        percent={35}
        steps={[
          { id: "1", label: "Query rows", state: "done" },
          {
            id: "2",
            label: "Write file",
            state: "failed",
            detail: "Timed out after 30 seconds",
          },
        ]}
      />
    </div>
  );
}
