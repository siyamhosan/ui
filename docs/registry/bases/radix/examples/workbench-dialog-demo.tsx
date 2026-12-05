"use client";

import { useState } from "react";

import { SelectableList } from "@/registry/bases/radix/components/selectable-list";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { WorkbenchDialog } from "@/registry/bases/radix/components/workbench-dialog";
import { Button } from "@/registry/bases/radix/ui/button";

const MATCHES = [
  { id: "m1", teams: "Harbor Foxes vs Iron Owls", score: "3 - 1" },
  { id: "m2", teams: "Night Market vs Tide Riders", score: "2 - 2" },
  { id: "m3", teams: "Harbor Foxes vs Night Market", score: "0 - 1" },
];

export default function WorkbenchDialogDemo() {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState("m1");
  const active = MATCHES.find((m) => m.id === activeId);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open workbench</Button>
      <WorkbenchDialog
        open={open}
        onOpenChange={setOpen}
        size="lg"
        title="Group A results"
        subtitle="Round 2, 3 matches"
        description="Check each match result before publishing."
        status={<StatusBadge tone="warning" label="Needs review" />}
        railLabel="Matches"
        rail={
          <SelectableList
            label="matches"
            items={MATCHES}
            getId={(m) => m.id}
            getRow={(m) => ({ title: m.teams })}
            activeId={activeId}
            onActiveChange={setActiveId}
          />
        }
        asideLabel="Activity"
        aside={
          <p className="text-sm text-muted-foreground">
            Score entered by the referee at 4:12 PM.
          </p>
        }
        footer={
          <>
            <Button variant="outline">Reject</Button>
            <Button>Approve</Button>
          </>
        }
      >
        <h3 className="text-sm font-medium">{active?.teams}</h3>
        <p className="text-3xl font-semibold tabular-nums">{active?.score}</p>
      </WorkbenchDialog>
    </>
  );
}
