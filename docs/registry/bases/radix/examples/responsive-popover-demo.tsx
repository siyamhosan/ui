"use client";

import { useState } from "react";

import {
  ResponsivePopover,
  ResponsivePopoverContent,
  ResponsivePopoverTrigger,
} from "@/registry/bases/radix/components/responsive-popover";
import { Button } from "@/registry/bases/radix/ui/button";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";

const OWNERS = ["Ava Chen", "Ben Okafor", "Chloe Park", "Dev Patel"];

export default function ResponsivePopoverDemo() {
  const [selected, setSelected] = useState<string[]>([]);
  const [mode, setMode] = useState<"auto" | "drawer">("auto");

  return (
    <div className="flex flex-col items-center gap-4">
      <ResponsivePopover mode={mode}>
        <ResponsivePopoverTrigger asChild>
          <Button variant="outline">
            Filter by owner{selected.length ? ` (${selected.length})` : ""}
          </Button>
        </ResponsivePopoverTrigger>
        <ResponsivePopoverContent
          title="Filter by owner"
          description="Show projects owned by these people."
          showTitle
        >
          <ul className="grid gap-2">
            {OWNERS.map((owner) => (
              <li key={owner}>
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={selected.includes(owner)}
                    onCheckedChange={(on) =>
                      setSelected((prev) =>
                        on ? [...prev, owner] : prev.filter((o) => o !== owner),
                      )
                    }
                  />
                  {owner}
                </label>
              </li>
            ))}
          </ul>
        </ResponsivePopoverContent>
      </ResponsivePopover>
      <Button
        variant="link"
        size="inline"
        onClick={() => setMode((m) => (m === "auto" ? "drawer" : "auto"))}
      >
        {mode === "auto" ? "Preview the phone drawer" : "Back to automatic"}
      </Button>
    </div>
  );
}
