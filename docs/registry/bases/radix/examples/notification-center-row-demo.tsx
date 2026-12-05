"use client";

import { GlobeIcon, UsersIcon } from "lucide-react";
import { useState } from "react";

import type { NotificationItem } from "@/registry/bases/radix/components/notification-center";

import {
  markRead,
  snooze,
  visibleNotifications,
} from "@/registry/bases/radix/components/notification-center-logic";
import {
  type NotificationCategories,
  NotificationRow,
} from "@/registry/bases/radix/components/notification-center-row";

const NOW = new Date("2026-11-03T12:00:00Z");

const CATEGORIES: NotificationCategories = {
  registration: { label: "Registration", icon: UsersIcon },
  domain: { label: "Domain", icon: GlobeIcon },
};

const SEED: NotificationItem[] = [
  {
    id: "n1",
    category: "registration",
    tone: "warning",
    title: "12 rosters are waiting for review",
    body: "Spring Cup closes registration in 2 days.",
    at: "2026-11-03T11:40:00Z",
    read: false,
  },
  {
    id: "n2",
    category: "domain",
    tone: "success",
    title: "teams.spring-cup.example is verified",
    at: "2026-11-03T09:05:00Z",
    read: true,
  },
];

export default function NotificationCenterRowDemo() {
  const [items, setItems] = useState(SEED);
  const visible = visibleNotifications(items, NOW);

  return (
    <ul className="w-full max-w-md divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-card">
      {visible.map((item) => (
        <NotificationRow
          key={item.id}
          item={item}
          now={NOW}
          timeZone="UTC"
          categories={CATEGORIES}
          onMarkRead={(id) => setItems((l) => markRead(l, id))}
          onSnooze={(id, until) => setItems((l) => snooze(l, id, until))}
        />
      ))}
      {visible.length === 0 ? (
        <li className="px-3 py-6 text-center text-sm text-muted-foreground">
          Snoozed notifications come back later.
        </li>
      ) : null}
    </ul>
  );
}
