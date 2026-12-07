"use client";

import { useState } from "react";

import {
  WizardLayout,
  type WizardState,
} from "@/registry/bases/radix/components/wizard-layout";
import { Button } from "@/registry/bases/radix/ui/button";

const STEPS = [
  { id: "one", label: "Method" },
  { id: "two", label: "Details" },
  { id: "three", label: "Review" },
];

const KINDS: WizardState["kind"][] = [
  "loading",
  "error",
  "forbidden",
  "not-found",
  "empty",
  "success",
];

export default function WizardLayoutStatesDemo() {
  const [kind, setKind] = useState<WizardState["kind"]>("loading");
  const state: WizardState =
    kind === "error"
      ? { kind, onRetry: () => setKind("loading") }
      : kind === "empty"
        ? { kind, message: "There are no projects to start from." }
        : { kind };

  return (
    <div className="grid w-full gap-2">
      <div className="flex flex-wrap gap-1">
        {KINDS.map((k) => (
          <Button
            key={k}
            type="button"
            size="sm"
            variant={k === kind ? "default" : "outline"}
            onClick={() => setKind(k)}
          >
            {k}
          </Button>
        ))}
      </div>
      <div className="h-[420px] overflow-auto rounded-lg border border-edge bg-background">
        <WizardLayout
          steps={STEPS}
          current="two"
          furthest={1}
          onStepChange={() => setKind("loading")}
          onFinish={() => {}}
          header={{ title: "New transfer" }}
          state={state}
          bottomBar="inline"
        >
          <WizardLayout.Success>
            <h2 className="text-lg font-semibold">All done</h2>
          </WizardLayout.Success>
        </WizardLayout>
      </div>
    </div>
  );
}
