"use client";

import { BreakdownList } from "@/registry/bases/radix/components/breakdown-list";

const TASKS = Array.from({ length: 12 }, (_, i) => ({
  id: `member-${i}`,
  label: `Member ${i + 1}`,
  secondary: i % 3 === 0 ? "Design" : "Engineering",
  value: 48 - i * 3,
  tone: i % 4 === 0 ? ("success" as const) : undefined,
}));

export default function BreakdownListMoreDemo() {
  return (
    <div className="grid w-full max-w-lg gap-4">
      <div className="rounded-lg border border-edge bg-surface p-5">
        <BreakdownList
          ariaLabel="Open tasks by member"
          items={TASKS}
          maxRows={5}
          collapseRest="show-more"
          size="sm"
        />
      </div>
      <div className="rounded-lg border border-edge bg-surface p-5">
        <BreakdownList ariaLabel="Empty" items={[]} />
      </div>
    </div>
  );
}
