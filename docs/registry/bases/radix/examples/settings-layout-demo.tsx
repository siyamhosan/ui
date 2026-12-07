"use client";

import { useState } from "react";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { SettingsLayout } from "@/registry/bases/radix/components/settings-layout";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";
import { Switch } from "@/registry/bases/radix/ui/switch";

const SAVED = {
  name: "Harbor Hall",
  slug: "harbor-hall",
  isPublic: false,
  digest: true,
};

const TABS = [
  { key: "general", label: "General", href: "#general" },
  { key: "members", label: "Members", href: "#members" },
  { key: "billing", label: "Billing", href: "#billing" },
];

const SECTIONS = [
  { id: "details", label: "Details" },
  { id: "visibility", label: "Visibility" },
  { id: "notifications", label: "Notifications" },
  { id: "danger", label: "Danger zone" },
];

export default function SettingsLayoutDemo() {
  const [saved, setSaved] = useState(SAVED);
  const [draft, setDraft] = useState(SAVED);
  const [saving, setSaving] = useState(false);
  const dirtyCount = (Object.keys(SAVED) as (keyof typeof SAVED)[]).filter(
    (k) => draft[k] !== saved[k],
  ).length;

  function save() {
    setSaving(true);
    setTimeout(() => {
      setSaved(draft);
      setSaving(false);
    }, 800);
  }

  return (
    <div className="h-[460px] w-full overflow-hidden rounded-lg border border-edge">
      <AppShell contained>
        <AppShell.Main width="default">
          <SettingsLayout
            header={{
              title: "Project settings",
              description: "Name, visibility and alerts for this project.",
            }}
            tabs={{ items: TABS, activeKey: "general" }}
            sections={SECTIONS}
            save={{
              dirty: dirtyCount > 0,
              dirtyCount,
              saving,
              blockers: draft.name.trim()
                ? []
                : [
                    {
                      id: "name",
                      text: "Name: enter a project name.",
                      fieldId: "p-name",
                    },
                  ],
              onSave: save,
              onDiscard: () => setDraft(saved),
            }}
          >
            <SectionCard
              id="details"
              title="Details"
              description="Shown in lists and on the project page."
            >
              <div className="grid gap-4">
                <div className="grid gap-1.5">
                  <Label htmlFor="p-name">Name</Label>
                  <Input
                    id="p-name"
                    value={draft.name}
                    onChange={(e) =>
                      setDraft({ ...draft, name: e.target.value })
                    }
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="p-slug">Address</Label>
                  <Input
                    id="p-slug"
                    value={draft.slug}
                    onChange={(e) =>
                      setDraft({ ...draft, slug: e.target.value })
                    }
                  />
                </div>
              </div>
            </SectionCard>
            <SectionCard
              id="visibility"
              title="Visibility"
              description="Who can find this project."
            >
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="p-public">Visible to everyone</Label>
                <Switch
                  id="p-public"
                  checked={draft.isPublic}
                  onCheckedChange={(v) => setDraft({ ...draft, isPublic: v })}
                />
              </div>
            </SectionCard>
            <SectionCard
              id="notifications"
              title="Notifications"
              description="How members hear about changes."
            >
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="p-digest">Send a weekly digest</Label>
                <Switch
                  id="p-digest"
                  checked={draft.digest}
                  onCheckedChange={(v) => setDraft({ ...draft, digest: v })}
                />
              </div>
            </SectionCard>
            <SectionCard
              id="danger"
              variant="danger"
              title="Danger zone"
              description="Actions here apply right away and are not part of Save."
            >
              <Button type="button" variant="destructive">
                Archive project
              </Button>
            </SectionCard>
          </SettingsLayout>
        </AppShell.Main>
      </AppShell>
    </div>
  );
}
