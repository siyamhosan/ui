import type { ComponentProps } from "react";

import { ProgressBar } from "@/registry/bases/radix/components/progress-bar";

const bars: ComponentProps<typeof ProgressBar>[] = [
  { label: "Profile completion", value: 42 },
  { label: "Uploading photos", value: 68, tone: "info" },
  { label: "Import finished", value: 100, tone: "success" },
  { label: "Storage used", value: 91, tone: "warning" },
  { label: "Sync failed", value: 30, tone: "error" },
  { label: "Preparing export" },
];

export default function ProgressBarDemo() {
  return (
    <div className="grid w-full max-w-md gap-4">
      {bars.map((bar) => (
        <div key={bar.label} className="grid gap-1.5">
          <span aria-hidden className="text-sm">
            {bar.label}
          </span>
          <ProgressBar {...bar} />
        </div>
      ))}
    </div>
  );
}
