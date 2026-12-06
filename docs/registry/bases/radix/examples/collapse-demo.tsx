"use client";

import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";

import { Collapse } from "@/registry/bases/radix/components/collapse";

export default function CollapseDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full max-w-sm rounded-lg border bg-card text-sm">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="collapse-demo-panel"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 rounded-lg px-4 py-3 font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        Schedule details
        <ChevronDownIcon
          aria-hidden
          className={
            open
              ? "size-4 rotate-180 text-muted-foreground transition-transform"
              : "size-4 text-muted-foreground transition-transform"
          }
        />
      </button>
      <Collapse id="collapse-demo-panel" open={open}>
        <p className="border-t px-4 py-3 text-muted-foreground">
          The office opens at 18:00. Check-in closes 15 minutes before the first
          meeting. Every project needs a named owner on the day.
        </p>
      </Collapse>
    </div>
  );
}
