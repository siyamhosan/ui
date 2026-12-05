"use client";

import { useState } from "react";

import type { PreviewApplyState } from "@/registry/bases/radix/components/proposal-lifecycle-logic";

import { PreviewApplyPanel } from "@/registry/bases/radix/components/preview-apply-panel";
import { TextField } from "@/registry/bases/radix/components/text-field";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function PreviewApplyPanelDemo() {
  const [state, setState] = useState<PreviewApplyState>("idle");
  const [source, setSource] = useState("spring-teams.csv");

  return (
    <PreviewApplyPanel
      className="w-full max-w-xl"
      title="Import teams"
      controls={
        <TextField label="Source file" value={source} onChange={setSource} />
      }
      state={state}
      summary={[
        { label: "New teams", value: 18, tone: "success" },
        { label: "Updated", value: 4, tone: "info" },
        { label: "Skipped", value: 2, tone: "warning" },
      ]}
      warnings={["2 rows have no contact email and will be skipped."]}
      preview={
        <p className="text-sm text-muted-foreground">
          24 rows read from {source}.
        </p>
      }
      previewLabel="Preview import"
      applyLabel="Import"
      confirmTitle="Import these teams?"
      confirmDescription="22 teams are added or updated."
      appliedMessage="22 teams were imported."
      resettable
      onPreview={async () => {
        setState("previewing");
        await wait(900);
        setState("previewed");
      }}
      onApply={async () => {
        setState("applying");
        await wait(900);
        setState("applied");
        return "22 teams were imported.";
      }}
    />
  );
}
