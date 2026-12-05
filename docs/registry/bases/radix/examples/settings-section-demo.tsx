"use client";

import { useState } from "react";

import { SettingsSection } from "@/registry/bases/radix/components/settings-section";
import { TextField } from "@/registry/bases/radix/components/text-field";

export default function SettingsSectionDemo() {
  const [saved, setSaved] = useState({
    name: "Spring Open",
    slug: "spring-open",
  });
  const [draft, setDraft] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = saved.name !== draft.name || saved.slug !== draft.slug;

  const save = async () => {
    setSaving(true);
    setError(null);
    await new Promise((resolve) => setTimeout(resolve, 700));
    setSaving(false);
    if (draft.slug === "taken") {
      setError("That slug is already used by another event.");
      return;
    }
    setSaved(draft);
  };

  return (
    <SettingsSection
      className="w-full max-w-lg"
      title="General"
      description="Name and public address of the event."
      dirty={dirty}
      saving={saving}
      error={error}
      onSave={save}
      onDiscard={() => {
        setDraft(saved);
        setError(null);
      }}
    >
      <TextField
        label="Name"
        value={draft.name}
        onChange={(name) => setDraft({ ...draft, name })}
      />
      <TextField
        label="Slug"
        description='Try "taken" to see a failed save.'
        value={draft.slug}
        onChange={(slug) => setDraft({ ...draft, slug })}
      />
    </SettingsSection>
  );
}
