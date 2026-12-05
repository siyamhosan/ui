"use client";

import { useState } from "react";

import {
  LiveIndicator,
  LiveRefreshIndicator,
  type LiveState,
} from "@/registry/bases/radix/components/live-indicator";

const STATES: LiveState[] = ["live", "idle", "stale", "error", "offline"];

export default function LiveIndicatorDemo() {
  const [paused, setPaused] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [updated, setUpdated] = useState<number | undefined>();

  const refresh = () => {
    setFetching(true);
    setTimeout(() => {
      setFetching(false);
      setUpdated(Date.now());
    }, 900);
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="grid grid-cols-2 gap-2">
        {STATES.map((state) => (
          <LiveIndicator
            key={state}
            state={state}
            reason={state === "stale" ? "No frames for 42s" : undefined}
          />
        ))}
      </div>
      <div className="rounded-lg border p-3">
        <LiveRefreshIndicator
          fetching={fetching}
          intervalMs={4000}
          updatedAt={updated}
          paused={paused}
          onRefresh={refresh}
          onPausedChange={setPaused}
        />
      </div>
    </div>
  );
}
