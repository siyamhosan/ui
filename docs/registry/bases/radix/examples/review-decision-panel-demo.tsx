"use client";

import { useState } from "react";

import {
  type DecidedRecord,
  ReviewDecisionPanel,
  type ReviewIssue,
} from "@/registry/bases/radix/components/review-decision-panel";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";

const QUEUE = [
  { id: "REG-1042", team: "Bravo United" },
  { id: "REG-1043", team: "Casa Collective" },
  { id: "REG-1044", team: "Delta Five" },
];

const ISSUES: ReviewIssue[] = [
  {
    id: "w1",
    label: "Two players share a contact email",
    detail: "Check the roster step.",
    severity: "warning",
  },
  { id: "w2", label: "Logo is under 256 px", severity: "warning" },
];

export default function ReviewDecisionPanelDemo() {
  const [index, setIndex] = useState(1);
  const [decided, setDecided] = useState<DecidedRecord | undefined>();
  const item = QUEUE[index] as (typeof QUEUE)[number];

  return (
    <div className="w-full max-w-sm">
      <ReviewDecisionPanel
        title={`${item.id} · ${item.team}`}
        status={
          <StatusBadge
            tone={decided ? "info" : "warning"}
            label={decided ? "Decided" : "Awaiting review"}
          />
        }
        issues={ISSUES}
        decided={decided}
        nav={{
          index,
          total: QUEUE.length,
          onPrev: () => {
            setIndex((i) => Math.max(0, i - 1));
            setDecided(undefined);
          },
          onNext: () => {
            setIndex((i) => Math.min(QUEUE.length - 1, i + 1));
            setDecided(undefined);
          },
        }}
        itemLabel="registration"
        onDecide={(decision, reason) =>
          setDecided({
            decision,
            by: "Maya Ortiz",
            at: "2026-05-09T14:20:00Z",
            note: reason || undefined,
          })
        }
      />
    </div>
  );
}
