"use client";

import { useState } from "react";

import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { SettingsLayout } from "@/registry/bases/radix/components/settings-layout";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

const SAVED = {
  company: "Northwind Studio",
  footer: "Thank you for your business.",
};

export default function SettingsLayoutPreviewDemo() {
  const [saved, setSaved] = useState(SAVED);
  const [draft, setDraft] = useState(SAVED);
  const dirty =
    draft.company !== saved.company || draft.footer !== saved.footer;

  return (
    <div className="h-[460px] w-full overflow-auto rounded-lg border border-edge p-4">
      <SettingsLayout
        width="narrow"
        header={{
          title: "Invoice template",
          description: "The preview updates as you type.",
        }}
        asideLabel="Preview"
        aside={
          <div
            className="grid gap-3 rounded-lg border border-edge bg-surface p-4 text-sm"
            aria-live="polite"
          >
            <p className="font-semibold">{draft.company || "Company name"}</p>
            <p className="text-muted-foreground">
              Invoice 0042 · Due in 14 days
            </p>
            <p className="border-t border-edge pt-3 text-xs text-muted-foreground">
              {draft.footer}
            </p>
          </div>
        }
        save={{
          dirty,
          onSave: () => setSaved(draft),
          onDiscard: () => setDraft(saved),
        }}
      >
        <SectionCard
          id="branding"
          title="Branding"
          description="Printed at the top."
        >
          <div className="grid gap-1.5">
            <Label htmlFor="i-company">Company name</Label>
            <Input
              id="i-company"
              value={draft.company}
              onChange={(e) => setDraft({ ...draft, company: e.target.value })}
            />
          </div>
        </SectionCard>
        <SectionCard
          id="footer"
          title="Footer"
          description="Printed at the bottom."
        >
          <div className="grid gap-1.5">
            <Label htmlFor="i-footer">Footer text</Label>
            <Input
              id="i-footer"
              value={draft.footer}
              onChange={(e) => setDraft({ ...draft, footer: e.target.value })}
            />
          </div>
        </SectionCard>
      </SettingsLayout>
    </div>
  );
}
