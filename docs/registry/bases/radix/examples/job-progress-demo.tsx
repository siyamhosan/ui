import { JobProgress } from "@/registry/bases/radix/components/job-progress";

export default function JobProgressDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <JobProgress
        counts={{ total: 1200, sent: 640, failed: 12 }}
        hint="running"
        perMinute={120}
        label="Invitations"
      />
      <JobProgress
        counts={{ total: 300, sent: 280, failed: 20 }}
        label="Reminders"
      />
      <JobProgress
        counts={{ total: 80, sent: 30, cancelled: 50 }}
        hint="cancelled"
        words={{ sent: "Approved", failed: "Needs a look" }}
        label="Approvals"
      />
    </div>
  );
}
