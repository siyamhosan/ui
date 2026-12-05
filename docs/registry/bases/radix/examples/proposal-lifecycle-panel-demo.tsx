"use client";

import { useState } from "react";

import type { LifecycleStage } from "@/registry/bases/radix/components/proposal-lifecycle-logic";

import { ProposalLifecyclePanel } from "@/registry/bases/radix/components/proposal-lifecycle-panel";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ProposalLifecyclePanelDemo() {
  const [stage, setStage] = useState<LifecycleStage>("proposed");

  return (
    <ProposalLifecyclePanel
      className="w-full max-w-xl"
      title="Move final to Sunday"
      description="Proposed change to the Spring Open schedule."
      stage={stage}
      meta={[
        { label: "Proposed by", value: "Priya Nair" },
        { label: "Affects", value: "4 matches, 8 teams" },
      ]}
      onApprove={() => {
        setStage("approved");
        return "Approved. Nothing has changed yet.";
      }}
      onCommit={async () => {
        setStage("committing");
        await wait(800);
        setStage("committed");
        return "The schedule was updated.";
      }}
      onDiscard={() => {
        setStage("rejected");
      }}
    >
      <p className="text-sm text-muted-foreground">
        The final moves from Saturday 18:00 to Sunday 14:00.
      </p>
    </ProposalLifecyclePanel>
  );
}
