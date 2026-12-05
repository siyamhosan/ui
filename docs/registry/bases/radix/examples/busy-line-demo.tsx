"use client";

import { useState } from "react";

import { BusyLine } from "@/registry/bases/radix/components/busy-line";
import { Button } from "@/registry/bases/radix/ui/button";

export default function BusyLineDemo() {
  const [active, setActive] = useState(true);

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div
        aria-busy={active}
        className="relative w-full overflow-hidden rounded-lg border bg-card p-4 text-sm"
      >
        <BusyLine active={active} />
        <p className="font-medium">Spring Cup</p>
        <p className="text-muted-foreground">24 teams registered</p>
      </div>
      <Button variant="outline" onClick={() => setActive((v) => !v)}>
        {active ? "Stop refreshing" : "Refresh"}
      </Button>
    </div>
  );
}
