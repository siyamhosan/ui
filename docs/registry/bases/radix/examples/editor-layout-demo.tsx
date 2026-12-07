"use client";

import { useState } from "react";

import {
  EditorLayout,
  type SaveIssue,
} from "@/registry/bases/radix/components/editor-layout";
import { StatusBadge } from "@/registry/bases/radix/components/status-badge";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { TextAreaField } from "@/registry/bases/radix/components/textarea-field";

const MEMBERS = [
  { name: "Priya Nair", role: "Owner" },
  { name: "Tom Becker", role: "Editor" },
  { name: "Ana Souza", role: "Viewer" },
];

const SAVED = { name: "Harbor Redesign", slug: "harbor", notes: "" };

export default function EditorLayoutDemo() {
  const [saved, setSaved] = useState(SAVED);
  const [draft, setDraft] = useState(SAVED);
  const [saving, setSaving] = useState(false);
  const [issues, setIssues] = useState<SaveIssue[]>([]);
  const [focusKey, setFocusKey] = useState(0);
  const changed = (Object.keys(draft) as (keyof typeof draft)[]).filter(
    (k) => draft[k] !== saved[k],
  );

  const save = () => {
    const found: SaveIssue[] = [];
    if (!draft.name.trim())
      found.push({ message: "Enter a project name.", fieldId: "details-name" });
    if (!/^[a-z0-9-]+$/.test(draft.slug))
      found.push({
        message: "Use lowercase letters, numbers and dashes in the address.",
        fieldId: "details-slug",
      });
    if (found.length > 0) {
      setIssues(found);
      setFocusKey((k) => k + 1);
      return;
    }
    setIssues([]);
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(draft);
    }, 700);
  };

  return (
    <div className="h-[460px] w-full overflow-auto rounded-lg border border-edge">
      <EditorLayout
        title="Project settings"
        back={{ href: "#", label: "Projects" }}
        status={<StatusBadge tone="neutral" label="Draft" />}
        meta={["Updated 2 days ago"]}
        dirty={changed.length > 0}
        dirtyCount={changed.length}
        saving={saving}
        onSave={save}
        onDiscard={() => {
          setDraft(saved);
          setIssues([]);
        }}
        issues={issues}
        issuesFocusKey={focusKey}
        sections={[
          { id: "details", label: "Details" },
          { id: "members", label: "Members" },
          { id: "danger", label: "Danger zone" },
        ]}
      >
        <EditorLayout.Section
          id="details"
          title="Details"
          description="Shown on the project page and in emails."
        >
          <div className="grid gap-4">
            <TextField
              id="details-name"
              label="Name"
              value={draft.name}
              onChange={(name) => setDraft({ ...draft, name })}
            />
            <TextField
              id="details-slug"
              label="Address"
              prefix="example.com/"
              value={draft.slug}
              onChange={(slug) => setDraft({ ...draft, slug })}
            />
            <TextAreaField
              id="details-notes"
              label="Notes"
              optional
              value={draft.notes}
              onChange={(notes) => setDraft({ ...draft, notes })}
            />
          </div>
        </EditorLayout.Section>
        <EditorLayout.Section id="members" title="Members">
          <ul className="divide-y divide-edge text-sm">
            {MEMBERS.map((m) => (
              <li key={m.name} className="flex justify-between py-2">
                <span>{m.name}</span>
                <span className="text-muted-foreground">{m.role}</span>
              </li>
            ))}
          </ul>
        </EditorLayout.Section>
        <EditorLayout.Section
          id="danger"
          title="Danger zone"
          variant="danger"
          description="Archiving hides the project from everyone."
        >
          <p className="text-sm text-muted-foreground">
            Only owners can archive a project.
          </p>
        </EditorLayout.Section>
        <EditorLayout.Aside label="Project summary">
          <div className="rounded-lg border border-edge bg-surface p-4 text-sm">
            <p className="font-medium">Summary</p>
            <dl className="mt-2 grid gap-1 text-muted-foreground">
              <div className="flex justify-between">
                <dt>Members</dt>
                <dd>{MEMBERS.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Status</dt>
                <dd>Draft</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              Clear the name and press Save to see the error summary.
            </p>
          </div>
        </EditorLayout.Aside>
      </EditorLayout>
    </div>
  );
}
