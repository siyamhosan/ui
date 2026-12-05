"use client";

import { useState } from "react";

import { WorkspaceSwitcher } from "@/registry/bases/radix/components/workspace-switcher";
import { pushRecent } from "@/registry/bases/radix/components/workspace-switcher-logic";

const ORGS = [
  { id: "harbor", label: "Harbor Events", description: "2 events" },
  { id: "campus", label: "Campus League", description: "1 event" },
  { id: "night", label: "Night Market Co", description: "No events yet" },
  { id: "river", label: "Riverside Club", description: "1 event" },
  { id: "summit", label: "Summit Runners", description: "1 event" },
  { id: "valley", label: "Valley Chess", description: "1 event" },
];

const EVENTS: Record<string, { id: string; label: string }[]> = {
  harbor: [
    { id: "spring", label: "Spring Open" },
    { id: "autumn", label: "Autumn Cup" },
  ],
  campus: [{ id: "finals", label: "Campus Finals" }],
  night: [],
  river: [{ id: "regatta", label: "Summer Regatta" }],
  summit: [{ id: "trail", label: "Trail 10K" }],
  valley: [{ id: "rapid", label: "Rapid Open" }],
};

export default function WorkspaceSwitcherDemo() {
  const [org, setOrg] = useState("harbor");
  const [event, setEvent] = useState("spring");
  const [recents, setRecents] = useState<string[]>(["campus", "harbor"]);
  const events = EVENTS[org] ?? [];

  return (
    <WorkspaceSwitcher
      className="w-full max-w-xl"
      primary={{
        label: "Organisation",
        items: ORGS,
        value: org,
        recentIds: recents,
        onChange: (id) => {
          setOrg(id);
          setEvent(EVENTS[id]?.[0]?.id ?? "");
          setRecents((r) => pushRecent(r, id));
        },
      }}
      secondary={{
        label: "Event",
        items: events,
        value: event,
        onChange: setEvent,
        disabledReason: events.length
          ? undefined
          : "This organisation has no events.",
      }}
    />
  );
}
