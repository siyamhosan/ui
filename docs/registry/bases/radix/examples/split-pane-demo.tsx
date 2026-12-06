"use client";

import { useState } from "react";

import {
  ListRow,
  RowList,
  RowStatus,
} from "@/registry/bases/radix/components/list-row";
import { SplitPane } from "@/registry/bases/radix/components/split-pane";

const MESSAGES = [
  { id: "m1", subject: "Welcome aboard", sender: "Ana Silva", status: "Read" },
  {
    id: "m2",
    subject: "Invoice for March",
    sender: "Marcus Lee",
    status: "Read",
  },
  {
    id: "m3",
    subject: "Design review notes",
    sender: "Priya Nair",
    status: "Unread",
  },
  { id: "m4", subject: "Lunch on Friday?", sender: "Jon Berg", status: "Read" },
];

export default function SplitPaneDemo() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = MESSAGES.find((m) => m.id === activeId);

  return (
    <SplitPane
      className="w-full max-w-3xl"
      heightClassName="h-72"
      masterLabel="Messages"
      detailLabel="Message"
      hasSelection={Boolean(active)}
      onBack={() => setActiveId(null)}
      master={
        <RowList
          aria-label="Messages"
          className="rounded-none border-0 shadow-none"
        >
          {MESSAGES.map((message) => (
            <ListRow
              key={message.id}
              density="compact"
              title={message.subject}
              subtitle={message.sender}
              status={
                <RowStatus
                  tone={message.status === "Read" ? "success" : "warning"}
                  label={message.status}
                />
              }
              active={message.id === activeId}
              onOpen={() => setActiveId(message.id)}
            />
          ))}
        </RowList>
      }
      detail={
        active ? (
          <div className="p-4 text-sm">
            <h3 className="font-medium">{active.subject}</h3>
            <p className="text-muted-foreground">From: {active.sender}</p>
            <p className="text-muted-foreground">Status: {active.status}</p>
          </div>
        ) : null
      }
    />
  );
}
