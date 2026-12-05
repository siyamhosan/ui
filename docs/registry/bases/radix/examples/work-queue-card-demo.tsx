"use client";

import { ClipboardCheckIcon, MessageSquareIcon, UsersIcon } from "lucide-react";

import {
  WorkQueueCard,
  WorkQueueGrid,
} from "@/registry/bases/radix/components/work-queue-card";

const NOW = new Date("2026-11-03T12:00:00Z");

export default function WorkQueueCardDemo() {
  return (
    <WorkQueueGrid
      label="Work queues"
      className="w-full max-w-2xl sm:grid-cols-2 xl:grid-cols-2"
    >
      <WorkQueueCard
        title="Registrations to review"
        icon={ClipboardCheckIcon}
        count={9}
        oldestAt="2026-11-01T08:00:00Z"
        now={NOW}
        trend={[0, 1, 1, 3, 2, 4, 6]}
        trendLabel="Arrived over the last 7 days: 0, 1, 1, 3, 2, 4, 6"
        preview={[
          { id: "1", label: "Harbor Foxes", meta: "2 days", href: "#" },
          { id: "2", label: "Iron Owls", meta: "1 day", href: "#" },
        ]}
        href="#"
        openLabel="Review registrations"
        emptyLabel="No registrations waiting"
      />
      <WorkQueueCard
        title="Support messages"
        icon={MessageSquareIcon}
        count={0}
        href="#"
        openLabel="Open inbox"
        emptyLabel="No messages waiting"
      />
      <WorkQueueCard
        title="Payouts"
        count={null}
        openLabel="Open payouts"
        emptyLabel="No payouts waiting"
      />
      <WorkQueueCard
        title="Team directory"
        icon={UsersIcon}
        description="Browse and edit every team."
        href="#"
        openLabel="Open directory"
        emptyLabel="No teams"
      />
    </WorkQueueGrid>
  );
}
