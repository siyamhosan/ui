"use client";

import { useState } from "react";

import { QueryBoundary } from "@/registry/bases/radix/components/query-boundary";
import { SegmentedControl } from "@/registry/bases/radix/components/segmented-control";

type Mode = "success" | "loading" | "error" | "empty";

const teams = ["Orbit Gaming", "Bravo United", "Echo Rising"];

export default function QueryBoundaryDemo() {
  const [mode, setMode] = useState<Mode>("success");

  const query = {
    data: mode === "success" ? teams : mode === "empty" ? [] : undefined,
    isPending: mode === "loading",
    isError: mode === "error",
    error: mode === "error" ? new Error("The teams service is down.") : null,
    refetch: () => setMode("success"),
  };

  return (
    <div className="grid w-full max-w-sm gap-4">
      <SegmentedControl<Mode>
        label="Query state"
        size="sm"
        value={mode}
        onChange={setMode}
        options={[
          { value: "success", label: "Success" },
          { value: "loading", label: "Loading" },
          { value: "error", label: "Error" },
          { value: "empty", label: "Empty" },
        ]}
      />
      <QueryBoundary
        query={query}
        label="teams"
        rows={3}
        emptyState={{
          title: "No teams yet",
          description: "Teams appear here once they register.",
        }}
      >
        {(data) => (
          <ul className="divide-y divide-edge rounded-lg border border-edge text-sm">
            {data.map((team) => (
              <li key={team} className="px-3 py-2">
                {team}
              </li>
            ))}
          </ul>
        )}
      </QueryBoundary>
    </div>
  );
}
