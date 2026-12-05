import { AdminEmptyState } from "@/registry/bases/radix/components/admin-empty-state";
import { Button } from "@/registry/bases/radix/ui/button";

export default function AdminEmptyStateDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <AdminEmptyState
        title="No events yet"
        description="Create an event to start collecting registrations."
        actions={<Button size="sm">New event</Button>}
      />
      <AdminEmptyState compact title="No results" />
    </div>
  );
}
