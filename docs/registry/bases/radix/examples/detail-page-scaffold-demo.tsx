"use client";

import { useState } from "react";

import { DetailPageScaffold } from "@/registry/bases/radix/components/detail-page-scaffold";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { Button } from "@/registry/bases/radix/ui/button";

const MODES = ["ready", "loading", "error", "stale", "not-found"] as const;
type Mode = (typeof MODES)[number];

const MODE_LABEL: Record<Mode, string> = {
  ready: "Ready",
  loading: "Loading",
  error: "Error",
  stale: "Stale",
  "not-found": "Not found",
};

export default function DetailPageScaffoldDemo() {
  const [mode, setMode] = useState<Mode>("ready");

  return (
    <div className="grid w-full max-w-3xl gap-3">
      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <Button
            key={m}
            size="sm"
            variant={mode === m ? "default" : "outline"}
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
          >
            {MODE_LABEL[m]}
          </Button>
        ))}
      </div>
      <div className="max-h-[360px] overflow-y-auto rounded-lg border p-4">
        <DetailPageScaffold
          header={{
            back: { label: "Delivery attempts", href: "#" },
            title: "Attempt #4821",
            status: <StatusBadge tone="warning" label="Pending" />,
            meta: [{ label: "Sent 12 minutes ago" }],
          }}
          loading={mode === "loading"}
          hasData={mode === "stale" || mode === "ready"}
          error={
            mode === "error" || mode === "stale"
              ? "The server did not respond (504)."
              : null
          }
          onRetry={() => setMode("ready")}
          notFound={
            mode === "not-found"
              ? {
                  title: "Attempt not found",
                  description: "It may have been deleted or the link is wrong.",
                  actions: (
                    <Button variant="outline" size="sm">
                      Back to attempts
                    </Button>
                  ),
                }
              : undefined
          }
          rail={
            <div className="rounded-lg border p-4 text-sm text-muted-foreground">
              Properties rail
            </div>
          }
        >
          <div className="rounded-lg border p-4 text-sm">
            Body sections go here.
          </div>
        </DetailPageScaffold>
      </div>
    </div>
  );
}
