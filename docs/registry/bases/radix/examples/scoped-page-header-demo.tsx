import { CalendarIcon, UsersIcon } from "lucide-react";

import { ScopedPageHeader } from "@/registry/bases/radix/components/scoped-page-header";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { Button } from "@/registry/bases/radix/ui/button";

export default function ScopedPageHeaderDemo() {
  return (
    <ScopedPageHeader
      className="w-full max-w-2xl"
      trail={[
        { label: "Northwind Events", href: "#workspace" },
        { label: "Autumn Open 2026", href: "#event" },
        { label: "Registrations", href: "#registrations" },
        { label: "Team Nova" },
      ]}
      title="Team Nova"
      subtitle="Submitted 2 hours ago"
      status={<StatusBadge tone="warning" label="Pending" />}
      meta={[
        { label: "5 players", icon: <UsersIcon /> },
        { label: "Autumn Open", icon: <CalendarIcon /> },
      ]}
      primaryAction={<Button>Review</Button>}
      actions={[{ id: "export", label: "Export", onSelect: () => {} }]}
    />
  );
}
