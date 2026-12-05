"use client";

import { MonitorIcon } from "lucide-react";
import { useState } from "react";

import { ItemList } from "@/registry/bases/radix/components/item-list";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { Button } from "@/registry/bases/radix/ui/button";

type Session = { id: string; device: string; where: string; current?: boolean };

const SESSIONS: Session[] = [
  {
    id: "s1",
    device: "Chrome on macOS",
    where: "Helsinki, Finland",
    current: true,
  },
  { id: "s2", device: "Safari on iPhone", where: "Helsinki, Finland" },
  { id: "s3", device: "Firefox on Windows", where: "Tampere, Finland" },
];

export default function ItemListDemo() {
  const [items, setItems] = useState(SESSIONS);

  return (
    <div className="w-full max-w-md">
      <ItemList
        label="sessions"
        items={items}
        getKey={(s) => s.id}
        leading={() => (
          <span className="grid size-8 place-items-center rounded-full bg-muted">
            <MonitorIcon className="size-4" aria-hidden />
          </span>
        )}
        title={(s) => s.device}
        description={(s) => s.where}
        trailing={(s) =>
          s.current ? (
            <StatusBadge tone="success" label="This device" />
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setItems((all) => all.filter((x) => x.id !== s.id))
              }
            >
              Sign out
            </Button>
          )
        }
        emptyState={{ title: "No sessions" }}
      />
    </div>
  );
}
