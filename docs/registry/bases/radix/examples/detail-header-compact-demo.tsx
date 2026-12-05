import { DetailHeader } from "@/registry/bases/radix/components/detail-header";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { Button } from "@/registry/bases/radix/ui/button";

export default function DetailHeaderCompactDemo() {
  return (
    <div className="w-full max-w-2xl rounded-lg border p-4">
      <DetailHeader
        density="compact"
        back={{ label: "Queues", href: "#" }}
        title="Support queue"
        subtitle="12 waiting"
        status={<StatusBadge tone="success" label="Open" />}
        primaryAction={<Button size="sm">Take next</Button>}
      />
    </div>
  );
}
