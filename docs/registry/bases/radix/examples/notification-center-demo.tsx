"use client";

import { DownloadIcon, GlobeIcon, TrophyIcon, UsersIcon } from "lucide-react";
import { useState } from "react";

import {
  type NotificationCategories,
  NotificationCenter,
  type NotificationItem,
  NotificationPanel,
} from "@/registry/bases/radix/components/notification-center";
import {
  markAllRead,
  markRead,
  snooze,
} from "@/registry/bases/radix/components/notification-center-logic";

const NOW = new Date("2026-11-03T12:00:00Z");

const CATEGORIES: NotificationCategories = {
  registration: { label: "Registration", icon: UsersIcon },
  domain: { label: "Domain", icon: GlobeIcon },
  export: { label: "Export", icon: DownloadIcon },
  event: { label: "Event", icon: TrophyIcon },
};

const SEED: NotificationItem[] = [
  {
    id: "n1",
    category: "registration",
    tone: "warning",
    title: "12 rosters are waiting for review",
    body: "Spring Cup closes registration in 2 days. The oldest has waited 3 days.",
    at: "2026-11-03T11:40:00Z",
    read: false,
  },
  {
    id: "n2",
    category: "domain",
    tone: "error",
    title: "Verification failed for play.spring-cup.example",
    body: "The TXT record _verify.play was not found. Check the value at your DNS provider.",
    at: "2026-11-03T09:05:00Z",
    read: false,
    mention: true,
  },
  {
    id: "n3",
    category: "export",
    tone: "success",
    title: "Roster export is ready",
    body: "teams-spring-cup.csv, 248 rows. The link expires in 24 hours.",
    at: "2026-11-03T08:30:00Z",
    read: true,
  },
  {
    id: "n4",
    category: "event",
    tone: "info",
    title: "You were assigned to Group B scheduling",
    at: "2026-11-02T16:20:00Z",
    read: false,
    mention: true,
  },
];

export default function NotificationCenterDemo() {
  const [items, setItems] = useState(SEED);

  const handlers = {
    onMarkRead: (id: string) => setItems((l) => markRead(l, id)),
    onMarkAllRead: () => setItems((l) => markAllRead(l)),
    onSnooze: (id: string, until: Date) =>
      setItems((l) => snooze(l, id, until)),
  };

  return (
    <div className="flex w-full max-w-sm flex-col items-end gap-2">
      <NotificationCenter
        timeZone="UTC"
        categories={CATEGORIES}
        items={items}
        now={NOW}
        preferencesHref="#"
        {...handlers}
      />
      <NotificationPanel
        className="h-80 w-full overflow-hidden rounded-lg border border-edge bg-popover text-popover-foreground shadow-[var(--depth-md)]"
        timeZone="UTC"
        categories={CATEGORIES}
        items={items}
        now={NOW}
        preferencesHref="#"
        {...handlers}
      />
    </div>
  );
}
