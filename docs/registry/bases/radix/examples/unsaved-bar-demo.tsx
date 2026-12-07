"use client";

import { useState } from "react";

import { UnsavedBar } from "@/registry/bases/radix/components/unsaved-bar";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

const SAVED = { name: "Spring Open", venue: "Harbor Hall" };

export default function UnsavedBarDemo() {
  const [saved, setSaved] = useState(SAVED);
  const [draft, setDraft] = useState({ ...SAVED, venue: "North Pavilion" });
  const [saving, setSaving] = useState(false);

  const changes = [
    draft.name !== saved.name && `Name: ${draft.name || "empty"}`,
    draft.venue !== saved.venue && `Venue: ${draft.venue || "empty"}`,
  ].filter((c): c is string => Boolean(c));
  const blockers = draft.name.trim()
    ? []
    : [{ id: "name", text: "Name: enter an event name.", fieldId: "bar-name" }];

  return (
    <div className="grid w-full max-w-lg gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor="bar-name">Event name</Label>
        <Input
          id="bar-name"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="bar-venue">Venue</Label>
        <Input
          id="bar-venue"
          value={draft.venue}
          onChange={(e) => setDraft({ ...draft, venue: e.target.value })}
        />
      </div>
      <UnsavedBar
        sticky={false}
        dirty={changes.length > 0}
        dirtyCount={changes.length}
        changes={changes}
        blockers={blockers}
        saving={saving}
        onDiscard={() => setDraft(saved)}
        onSave={() => {
          setSaving(true);
          setTimeout(() => {
            setSaved(draft);
            setSaving(false);
          }, 800);
        }}
      />
    </div>
  );
}
