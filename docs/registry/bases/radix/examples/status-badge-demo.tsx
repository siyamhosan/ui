"use client";

import { UsersIcon } from "lucide-react";

import {
  StatusBadge,
  StatusDot,
} from "@/registry/bases/radix/components/status-badge";

export default function StatusBadgeDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <StatusBadge status="active" />
        <StatusBadge status="pending" />
        <StatusBadge status="in_progress" />
        <StatusBadge status="failed" />
        <StatusBadge status="archived" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <StatusBadge tone="success" label="Confirmed" />
        <StatusBadge tone="warning" label="Waitlisted" />
        <StatusBadge tone="error" label="Cancelled" />
        <StatusBadge tone="info" label="Draft" />
        <StatusBadge tone="neutral" label="Hidden" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <StatusBadge tone="success" label="On air" live />
        <StatusBadge tone="warning" label="With icon" icon={UsersIcon} />
        <StatusBadge tone="info" label="No dot" dot={false} />
        <StatusBadge tone="neutral" label="Compact" density="compact" />
      </div>
      <div className="flex items-center gap-4 text-sm">
        <span className="flex items-center gap-2">
          <StatusDot tone="success" pulse />
          Venue online
        </span>
        <span className="flex items-center gap-2">
          <StatusDot tone="error" size="md" />
          Check-in offline
        </span>
      </div>
    </div>
  );
}
