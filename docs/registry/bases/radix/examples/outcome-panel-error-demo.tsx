"use client";

import { useState } from "react";

import {
  OutcomePanel,
  OutcomeStage,
} from "@/registry/bases/radix/components/outcome-panel";
import { Button } from "@/registry/bases/radix/ui/button";

export default function OutcomePanelErrorDemo() {
  const [view, setView] = useState<"form" | "outcome">("form");

  return (
    <div className="w-full max-w-sm rounded-xl border border-edge bg-surface p-5">
      <OutcomeStage
        view={view}
        outcome={
          <OutcomePanel
            tone="error"
            title="Could not publish the schedule"
            message="Two matches overlap on Court 3. Fix the overlap and try again."
            primary={{ label: "Try again", onClick: () => setView("form") }}
          />
        }
      >
        <div className="grid gap-3">
          <div>
            <h3 className="text-base font-semibold">Publish schedule</h3>
            <p className="text-sm text-muted-foreground">
              Teams see the match times once it is published.
            </p>
          </div>
          <Button onClick={() => setView("outcome")}>Publish</Button>
        </div>
      </OutcomeStage>
    </div>
  );
}
