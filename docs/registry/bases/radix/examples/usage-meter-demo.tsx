"use client";

import { useState } from "react";

import {
  UsageMeter,
  UsageMeterGroup,
} from "@/registry/bases/radix/components/usage-meter";

export default function UsageMeterDemo() {
  const [calls, setCalls] = useState(12_400);
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <UsageMeter label="Seats" used={8} limit={10} unit="seats" />
      <UsageMeter
        label="Storage"
        used={42.5}
        limit={50}
        unit="GB"
        hint="Resets on 1 Jan"
      />
      <UsageMeter
        label="API calls"
        used={calls}
        limit={10_000}
        format={(n) => n.toLocaleString("en-US")}
        onReset={() => setCalls(0)}
      />
      <UsageMeter label="Projects" used={12} limit={null} />
      <UsageMeterGroup
        label="Storage by team"
        limit={100}
        segments={[
          { label: "Design", value: 34 },
          { label: "Docs", value: 21 },
          { label: "Media", value: 3 },
        ]}
      />
      <div className="flex items-center justify-between text-sm">
        Quota per member
        <UsageMeter label="Quota" used={3} limit={3} variant="inline" />
      </div>
    </div>
  );
}
