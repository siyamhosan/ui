"use client";

import { useState } from "react";

import {
  ChangePlanReview,
  type PlanGroup,
  type PlanState,
} from "@/registry/bases/radix/components/change-plan-review";

const groups: PlanGroup[] = [
  {
    id: "placed",
    label: "Will be placed",
    tone: "success",
    applies: true,
    items: [
      { id: "p1", label: "North Harbor", detail: "Group A, seed 1" },
      { id: "p2", label: "River City", detail: "Group B, seed 1" },
      { id: "p3", label: "Summit Club", detail: "Group A, seed 2" },
    ],
  },
];

export default function ChangePlanReviewDemo() {
  const [state, setState] = useState<PlanState>("ready");
  return (
    <ChangePlanReview
      className="w-full max-w-2xl"
      title="Distribute teams into groups"
      state={state}
      summary={[
        { label: "To place", value: 3, tone: "success" },
        { label: "Groups", value: 2 },
      ]}
      groups={groups}
      seed="8f3a-21c9"
      commitLabel="Apply distribution"
      onCommit={() => {
        setState("committed");
      }}
      onDiscard={() => setState("discarded")}
      onRecalculate={() => setState("ready")}
    />
  );
}
