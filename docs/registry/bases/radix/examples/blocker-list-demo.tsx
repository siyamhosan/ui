"use client";

import { useState } from "react";

import type { Blocker } from "@/registry/bases/radix/components/blocker-logic";

import { BlockerList } from "@/registry/bases/radix/components/blocker-list";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

export default function BlockerListDemo() {
  const [name, setName] = useState("");
  const [closes, setCloses] = useState("");

  const blockers: Blocker[] = [
    ...(name.trim()
      ? []
      : [
          {
            section: "Details",
            field: "Event name",
            message: "Enter a name.",
            focusId: "blocker-name",
          },
        ]),
    ...(closes
      ? []
      : [
          {
            section: "Registration",
            field: "Closes",
            message: "Set when registration closes.",
            focusId: "blocker-close",
          },
        ]),
    { section: "Venue", message: "Pick a venue." },
  ];

  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="grid gap-2">
        <Label htmlFor="blocker-name">Event name</Label>
        <Input
          id="blocker-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="blocker-close">Registration closes</Label>
        <Input
          id="blocker-close"
          type="date"
          value={closes}
          onChange={(event) => setCloses(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Button disabled aria-describedby="blocker-list" className="w-fit">
          Publish event
        </Button>
        <BlockerList id="blocker-list" max={2} blockers={blockers} />
      </div>
    </div>
  );
}
