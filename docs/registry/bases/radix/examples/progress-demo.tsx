"use client";

import * as React from "react";

import { Progress } from "@/registry/bases/radix/ui/progress";

export default function ProgressDemo() {
  const [value, setValue] = React.useState(13);

  React.useEffect(() => {
    const timer = setTimeout(() => setValue(66), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="grid gap-1.5">
        <div className="flex justify-between text-sm">
          <span>Registrations</span>
          <span className="text-muted-foreground">{value}%</span>
        </div>
        <Progress value={value} aria-label="Registrations" />
      </div>
      <div className="grid gap-1.5">
        <div className="flex justify-between text-sm">
          <span>Speakers confirmed</span>
          <span className="text-muted-foreground">100%</span>
        </div>
        <Progress value={100} className="h-1" aria-label="Speakers confirmed" />
      </div>
    </div>
  );
}
