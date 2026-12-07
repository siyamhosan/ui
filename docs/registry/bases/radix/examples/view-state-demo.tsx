"use client";

import { useState } from "react";

import { ViewState } from "@/registry/bases/radix/components/view-state";
import { Button } from "@/registry/bases/radix/ui/button";

type Mode =
  | "content"
  | "fetching"
  | "loading"
  | "empty"
  | "no-results"
  | "error"
  | "stale";

const MODES: { id: Mode; label: string }[] = [
  { id: "content", label: "Content" },
  { id: "fetching", label: "Refreshing" },
  { id: "loading", label: "Loading" },
  { id: "empty", label: "Empty" },
  { id: "no-results", label: "No results" },
  { id: "error", label: "Error" },
  { id: "stale", label: "Refresh failed" },
];

const PROJECTS = ["Harbor", "Atlas", "Nimbus", "Meridian"];

export default function ViewStateDemo() {
  const [mode, setMode] = useState<Mode>("content");
  const hasItems =
    mode === "content" || mode === "fetching" || mode === "stale";

  return (
    <div className="grid w-full max-w-lg gap-4">
      <div className="flex flex-wrap gap-1">
        {MODES.map((m) => (
          <Button
            key={m.id}
            size="xs"
            variant={m.id === mode ? "default" : "outline"}
            aria-pressed={m.id === mode}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </Button>
        ))}
      </div>
      <ViewState
        label="projects"
        count={hasItems ? PROJECTS.length : 0}
        loading={mode === "loading"}
        fetching={mode === "fetching"}
        error={
          mode === "error" || mode === "stale"
            ? "The server did not answer."
            : null
        }
        onRetry={() => setMode("content")}
        noResults={
          mode === "no-results"
            ? { activeCount: 2, onClear: () => setMode("content") }
            : undefined
        }
        emptyState={{
          title: "No projects yet",
          description: "Projects appear here once they are created.",
        }}
        skeleton="list"
        skeletonRows={3}
      >
        <ul className="divide-y rounded-lg border">
          {PROJECTS.map((project) => (
            <li key={project} className="px-3 py-2 text-sm">
              {project}
            </li>
          ))}
        </ul>
      </ViewState>
    </div>
  );
}
