"use client";

import { CheckCircle2Icon } from "lucide-react";
import { useState } from "react";

import {
  StatStrip,
  StatTile,
} from "@/registry/bases/radix/components/stat-tile";

export default function StatTileDemo() {
  const [filter, setFilter] = useState("pending");

  return (
    <div className="grid w-full max-w-2xl gap-4">
      <StatStrip>
        <StatTile
          variant="strip"
          label="Pending review"
          value={42}
          unit="teams"
          tone="warning"
          delta={{ label: "9 today", direction: "up", good: false }}
          spark={[4, 6, 5, 9, 12, 11, 18, 24, 31, 42]}
          active={filter === "pending"}
          onClick={() => setFilter("pending")}
        />
        <StatTile
          variant="strip"
          label="Approved"
          value={118}
          unit="of 128"
          tone="success"
          delta={{ label: "12%", direction: "up" }}
          spark={[60, 62, 70, 74, 80, 91, 99, 104, 112, 118]}
          active={filter === "approved"}
          onClick={() => setFilter("approved")}
        />
      </StatStrip>
      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile
          label="Checked in"
          value={96}
          unit="players"
          icon={CheckCircle2Icon}
          tone="success"
          tinted
        />
        <StatTile
          label="Teams by status"
          value={160}
          segments={[
            { label: "Approved", value: 120, tone: "success" },
            { label: "Pending", value: 34, tone: "warning" },
            { label: "Rejected", value: 6, tone: "error" },
          ]}
        />
        <StatTile
          label="Avg. review time"
          value="4m 12s"
          delta={{ label: "38s", direction: "down", good: true }}
          stale="14m"
        />
      </div>
    </div>
  );
}
