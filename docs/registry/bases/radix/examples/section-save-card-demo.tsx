"use client";

import { useMemo, useState } from "react";

import { SectionSaveCard } from "@/registry/bases/radix/components/section-save-card";
import { TextField } from "@/registry/bases/radix/components/text-field";

export default function SectionSaveCardDemo() {
  const [saved, setSaved] = useState({
    name: "Spring Open",
    slug: "spring-open",
  });
  const [draft, setDraft] = useState(saved);
  const dirty = draft.name !== saved.name || draft.slug !== saved.slug;

  const issues = useMemo(
    () => [
      ...(draft.name.trim()
        ? []
        : [{ message: "Name is required.", fieldId: "ssc-name" }]),
      ...(/^[a-z0-9-]+$/.test(draft.slug)
        ? []
        : [
            {
              message: "Slug can only use a-z, 0-9 and dashes.",
              fieldId: "ssc-slug",
            },
          ]),
    ],
    [draft],
  );

  return (
    <SectionSaveCard
      className="w-full max-w-lg"
      title="General"
      description="Name and public address of the event."
      dirty={dirty}
      issues={issues}
      onDiscard={() => setDraft(saved)}
      onSave={async () => {
        await new Promise((resolve) => setTimeout(resolve, 700));
        setSaved(draft);
      }}
    >
      <TextField
        id="ssc-name"
        label="Name"
        value={draft.name}
        onChange={(name) => setDraft({ ...draft, name })}
      />
      <TextField
        id="ssc-slug"
        label="Slug"
        value={draft.slug}
        onChange={(slug) => setDraft({ ...draft, slug })}
      />
    </SectionSaveCard>
  );
}
