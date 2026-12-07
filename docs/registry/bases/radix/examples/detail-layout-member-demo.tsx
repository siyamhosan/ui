"use client";

import { useState } from "react";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import { DetailLayout } from "@/registry/bases/radix/components/detail-layout";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { UnsavedBar } from "@/registry/bases/radix/components/unsaved-bar";
import { Button } from "@/registry/bases/radix/ui/button";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";

export default function DetailLayoutMemberDemo() {
  const [saved, setSaved] = useState("Avery Stone");
  const [name, setName] = useState("Avery Stone");
  const [before, setBefore] = useState(false);
  const dirty = name !== saved;
  return (
    <div className="grid w-full gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="w-fit"
        aria-pressed={before}
        onClick={() => setBefore((v) => !v)}
      >
        Aside before main on phones
      </Button>
      <div className="h-[420px] overflow-hidden rounded-lg border border-edge">
        <AppShell contained>
          <AppShell.Main width="full">
            <DetailLayout
              noun="member"
              header={{
                title: saved,
                back: { href: "#members", label: "Members" },
                meta: ["Editor", "Joined 2024"],
                primary: { id: "invite", label: "Resend invite" },
              }}
            >
              <DetailLayout.Main>
                <SectionCard id="profile" title="Profile">
                  <div className="grid max-w-sm gap-1.5">
                    <Label htmlFor="member-name">Name</Label>
                    <Input
                      id="member-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </SectionCard>
              </DetailLayout.Main>
              <DetailLayout.Aside
                label="Member summary"
                placement={before ? "before" : "after"}
              >
                <SectionCard id="access" title="Access">
                  <p className="text-sm text-muted-foreground">
                    3 projects, 1 team.
                  </p>
                </SectionCard>
              </DetailLayout.Aside>
            </DetailLayout>
            {dirty ? (
              <AppShell.BottomBar id="save" layer="save">
                <UnsavedBar
                  sticky={false}
                  dirty
                  changes={[`Name: ${name || "empty"}`]}
                  onSave={() => setSaved(name)}
                  onDiscard={() => setName(saved)}
                />
              </AppShell.BottomBar>
            ) : null}
          </AppShell.Main>
        </AppShell>
      </div>
    </div>
  );
}
