"use client";

import { useState } from "react";

import {
  OutcomePanel,
  OutcomeStage,
} from "@/registry/bases/radix/components/outcome-panel";
import { Button } from "@/registry/bases/radix/ui/button";

export default function OutcomePanelDemo() {
  const [view, setView] = useState<"form" | "outcome">("form");

  return (
    <div className="w-full max-w-sm rounded-xl border border-edge bg-surface p-5">
      <OutcomeStage
        view={view}
        outcome={
          <OutcomePanel
            tone="success"
            title="Invitation sent"
            message="Three organisers were invited to the Spring Open workspace."
            primary={{ label: "Done", onClick: () => setView("form") }}
            secondary={{
              label: "Invite more",
              onClick: () => setView("form"),
            }}
          />
        }
      >
        <div className="grid gap-3">
          <div>
            <h3 className="text-base font-semibold">Invite organisers</h3>
            <p className="text-sm text-muted-foreground">
              They get access to the Spring Open workspace.
            </p>
          </div>
          <Button onClick={() => setView("outcome")}>Send invitations</Button>
        </div>
      </OutcomeStage>
    </div>
  );
}
