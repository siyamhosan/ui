"use client";

import { useState } from "react";

import { StepRail } from "@/registry/bases/radix/components/step-rail";
import {
  advanceFurthest,
  deriveStepStates,
} from "@/registry/bases/radix/components/step-rail-logic";
import { Button } from "@/registry/bases/radix/ui/button";

const STEPS = [
  { id: "upload", label: "Upload file", summary: "customers-2026.csv" },
  { id: "columns", label: "Map columns", summary: "1 column not matched" },
  { id: "review", label: "Review rows", summary: "48 rows" },
  { id: "import", label: "Import" },
];

export default function StepRailDemo() {
  const [index, setIndex] = useState(2);
  const [furthest, setFurthest] = useState(2);
  const states = deriveStepStates(STEPS.length, index, furthest, [1]);
  const steps = STEPS.map((s, i) => ({ ...s, state: states[i] ?? "todo" }));
  const current = STEPS[index]?.id ?? "upload";
  const select = (id: string) => setIndex(STEPS.findIndex((s) => s.id === id));

  return (
    <div className="flex w-full max-w-xl flex-col gap-8">
      <StepRail
        label="Import steps"
        steps={steps}
        current={current}
        onSelect={select}
      />
      <div className="flex gap-8">
        <StepRail
          orientation="vertical"
          label="Import steps, vertical"
          steps={steps}
          current={current}
          onSelect={select}
          className="flex-1"
        />
        <div className="flex flex-1 flex-col gap-4">
          <StepRail
            compact
            label="Import steps, compact"
            steps={steps}
            current={current}
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              Back
            </Button>
            <Button
              size="sm"
              disabled={index === STEPS.length - 1}
              onClick={() => {
                setFurthest(advanceFurthest(furthest, index, STEPS.length));
                setIndex(index + 1);
              }}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
