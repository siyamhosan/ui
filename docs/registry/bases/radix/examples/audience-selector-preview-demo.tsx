"use client";

import { useState } from "react";

import {
  type AudiencePreview,
  AudienceSelectorPreview,
} from "@/registry/bases/radix/components/audience-selector-preview";

const TEAMS = [
  { value: "north", label: "North Harbor" },
  { value: "river", label: "River City" },
  { value: "summit", label: "Summit Club" },
  { value: "delta", label: "Delta Crew" },
  { value: "pine", label: "Pine Hill" },
];

function resolve(mode: string, values: string[]): AudiencePreview {
  const teams =
    mode === "all" ? TEAMS : TEAMS.filter((t) => values.includes(t.value));
  return {
    count: teams.length,
    sample: teams.map((t) => ({ id: t.value, label: t.label })),
    fingerprint: `${mode}-${teams.map((t) => t.value).join("-")}`,
  };
}

export default function AudienceSelectorPreviewDemo() {
  const [mode, setMode] = useState("all");
  const [values, setValues] = useState<string[]>([]);
  const [preview, setPreview] = useState<AudiencePreview | null>(() =>
    resolve("all", []),
  );
  const [key, setKey] = useState("all:");
  const current = `${mode}:${values.join(",")}`;

  return (
    <AudienceSelectorPreview
      className="w-full max-w-xl"
      recipientNoun="team"
      modes={[
        {
          value: "all",
          label: "All teams",
          description: "Every registered team.",
        },
        { value: "some", label: "Selected teams", needsValues: true },
      ]}
      mode={mode}
      onModeChange={setMode}
      valueOptions={TEAMS}
      values={values}
      onValuesChange={setValues}
      preview={preview}
      stale={preview !== null && key !== current}
      onPreview={() => {
        setPreview(resolve(mode, values));
        setKey(current);
      }}
    />
  );
}
