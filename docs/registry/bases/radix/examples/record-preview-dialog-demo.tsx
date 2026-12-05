"use client";

import { useState } from "react";

import { RecordPreviewDialog } from "@/registry/bases/radix/components/record-preview-dialog";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { Button } from "@/registry/bases/radix/ui/button";

const players = [
  { id: "1", name: "Maya Okafor", role: "Captain" },
  { id: "2", name: "Jonas Lind", role: "Support" },
  { id: "3", name: "Priya Nair", role: "Striker" },
  { id: "4", name: "Leo Marsh", role: "Substitute" },
];

export default function RecordPreviewDialogDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Preview roster
      </Button>
      <RecordPreviewDialog
        open={open}
        onOpenChange={setOpen}
        title="Orbit Gaming"
        description="Roster for the Spring Open."
        summary={<StatusBadge tone="success" label="Approved" />}
        label="players"
        items={players}
        getKey={(player) => player.id}
        renderItem={(player) => (
          <span className="flex items-center justify-between gap-3">
            <span className="font-medium">{player.name}</span>
            <span className="text-muted-foreground">{player.role}</span>
          </span>
        )}
        footer={
          <Button size="sm" onClick={() => setOpen(false)}>
            Open record
          </Button>
        }
      />
    </>
  );
}
