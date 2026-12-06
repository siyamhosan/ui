"use client";

import { useState } from "react";

import { TimePicker } from "@/registry/bases/radix/components/time-picker";
import { Label } from "@/registry/bases/radix/ui/label";

const format = (minutes: number | null) => {
  if (minutes === null) return "No time";
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, "0");
  return `${h}:${m}`;
};

export default function TimePickerDemo() {
  const [opensAt, setOpensAt] = useState<number | null>(9 * 60);
  const [start, setStart] = useState<number | null>(13 * 60 + 30);

  return (
    <div className="grid w-full max-w-xs gap-4">
      <div className="grid gap-1.5">
        <Label id="opens-label">Opens at</Label>
        <TimePicker
          labelledBy="opens-label"
          value={opensAt}
          onChange={setOpensAt}
          clearable
        />
        <p className="text-xs text-muted-foreground">
          Minutes after midnight: {opensAt ?? "none"}
        </p>
      </div>
      <div className="grid gap-1.5">
        <Label id="start-label">Start time (24-hour)</Label>
        <TimePicker
          labelledBy="start-label"
          value={start}
          onChange={setStart}
          hour12={false}
        />
        <p className="text-xs text-muted-foreground">{format(start)}</p>
      </div>
    </div>
  );
}
