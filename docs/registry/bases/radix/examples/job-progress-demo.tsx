import { JobProgress } from "@/registry/bases/radix/components/job-progress";

export default function JobProgressDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <JobProgress
        counts={{ total: 1200, succeeded: 640, failed: 12 }}
        hint="running"
        perMinute={120}
        label="Import"
      />
      <JobProgress
        counts={{ total: 300, succeeded: 280, failed: 20 }}
        label="Sync"
      />
      <JobProgress
        counts={{ total: 80, succeeded: 30, cancelled: 50 }}
        hint="cancelled"
        words={{ succeeded: "Imported", failed: "Skipped" }}
        label="Migration"
      />
    </div>
  );
}
