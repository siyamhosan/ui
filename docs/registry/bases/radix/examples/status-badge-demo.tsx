"use client";

import { UsersIcon } from "lucide-react";

import {
  StatusBadge,
  StatusDot,
  type StatusTone,
} from "@/registry/bases/radix/components/status-badge";

const TONES: Record<string, StatusTone> = {
  active: "success",
  pending: "warning",
  in_progress: "info",
  failed: "error",
  archived: "neutral",
};

export default function StatusBadgeDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <StatusBadge status="active" toneMap={TONES} />
        <StatusBadge status="pending" toneMap={TONES} />
        <StatusBadge status="in_progress" toneMap={TONES} />
        <StatusBadge status="failed" toneMap={TONES} />
        <StatusBadge status="archived" toneMap={TONES} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <StatusBadge tone="success" label="Confirmed" />
        <StatusBadge tone="warning" label="Waiting" />
        <StatusBadge tone="error" label="Cancelled" />
        <StatusBadge tone="info" label="Draft" />
        <StatusBadge tone="neutral" label="Hidden" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <StatusBadge tone="success" label="Live" live />
        <StatusBadge tone="warning" label="With icon" icon={UsersIcon} />
        <StatusBadge tone="info" label="No dot" dot={false} />
        <StatusBadge tone="neutral" label="Compact" density="compact" />
      </div>
      <div className="flex items-center gap-4 text-sm">
        <span className="flex items-center gap-2">
          <StatusDot tone="success" pulse />
          Server online
        </span>
        <span className="flex items-center gap-2">
          <StatusDot tone="error" size="md" />
          Sync offline
        </span>
      </div>
    </div>
  );
}
