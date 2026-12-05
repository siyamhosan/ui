"use client";

import { useState } from "react";

import {
  LeaveGuardDialog,
  useUnsavedLeaveGuard,
} from "@/registry/bases/radix/components/use-unsaved-leave-guard";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

export default function UseUnsavedLeaveGuardDemo() {
  const [saved, setSaved] = useState("Spring Open");
  const [name, setName] = useState(saved);
  const [page, setPage] = useState<"edit" | "events">("edit");
  const dirty = name !== saved;
  const { guard, prompt } = useUnsavedLeaveGuard({ dirty });

  if (page === "events")
    return (
      <div className="grid justify-items-center gap-3">
        <p className="text-sm">You left the editor.</p>
        <Button variant="outline" size="sm" onClick={() => setPage("edit")}>
          Back to the editor
        </Button>
      </div>
    );

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="guard-name">Event name</Label>
        <Input
          id="guard-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <p className="text-sm text-muted-foreground">
          Change the name, then go to events.
        </p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" disabled={!dirty} onClick={() => setSaved(name)}>
          Save
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => guard(() => setPage("events"))}
        >
          Go to events
        </Button>
      </div>
      <LeaveGuardDialog prompt={prompt} />
    </div>
  );
}
