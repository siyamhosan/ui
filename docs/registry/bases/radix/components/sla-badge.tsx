"use client";

import { slaReading } from "@/registry/bases/radix/components/sla-logic";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";

export function SlaBadge({
  ageMinutes,
  targetMinutes,
  className,
}: {
  ageMinutes: number;
  targetMinutes: number;
  className?: string;
}) {
  const r = slaReading(ageMinutes, targetMinutes);
  return (
    <StatusBadge
      tone={r.tone}
      label={r.label}
      density="compact"
      className={className}
    />
  );
}
