"use client";

import { useState } from "react";

import { SectionCard } from "@/registry/bases/radix/components/section-card";
import {
  SettingsLayout,
  type SettingsState,
} from "@/registry/bases/radix/components/settings-layout";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/bases/radix/ui/select";

type Mode =
  | "ready"
  | "loading"
  | "error"
  | "forbidden"
  | "feature-off"
  | "read-only";

const MODES: { value: Mode; label: string }[] = [
  { value: "ready", label: "Ready" },
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
  { value: "forbidden", label: "No access" },
  { value: "feature-off", label: "Feature off" },
  { value: "read-only", label: "Read only" },
];

export default function SettingsLayoutStatesDemo() {
  const [mode, setMode] = useState<Mode>("loading");

  const state: SettingsState =
    mode === "loading"
      ? { kind: "loading" }
      : mode === "error"
        ? { kind: "error", onRetry: () => setMode("ready") }
        : mode === "forbidden"
          ? { kind: "forbidden", requirement: "Automation access" }
          : mode === "feature-off"
            ? {
                kind: "feature-off",
                title: "Task automation is off",
                description:
                  "Turn it on in workspace settings to edit these rules.",
                action: {
                  id: "enable",
                  label: "Open workspace settings",
                  href: "#",
                },
              }
            : { kind: "ready" };

  return (
    <div className="grid w-full gap-3">
      <div className="flex items-center gap-2">
        <Label htmlFor="settings-state">State</Label>
        <Select value={mode} onValueChange={(v) => setMode(v as Mode)}>
          <SelectTrigger id="settings-state" size="sm" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent size="sm">
            {MODES.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="h-[400px] overflow-auto rounded-lg border border-edge p-4">
        <SettingsLayout
          header={{
            title: "Task automation",
            description: "Rules that run on new tasks.",
          }}
          state={state}
          readOnly={
            mode === "read-only"
              ? { reason: "Only owners can edit rules." }
              : false
          }
          aside={
            <p className="text-sm text-muted-foreground">Rules run in order.</p>
          }
          sections={[
            { id: "rules", label: "Rules" },
            { id: "schedule", label: "Schedule" },
          ]}
          nav="index"
        >
          <SectionCard
            id="rules"
            title="Rules"
            description="Applied to every new task."
          >
            <div className="grid gap-1.5">
              <Label htmlFor="s-rule">Default assignee</Label>
              <Input id="s-rule" defaultValue="Triage team" />
            </div>
          </SectionCard>
          <SectionCard
            id="schedule"
            title="Schedule"
            description="When rules run."
          >
            <div className="grid gap-1.5">
              <Label htmlFor="s-time">Run at</Label>
              <Input id="s-time" defaultValue="09:00" />
            </div>
          </SectionCard>
        </SettingsLayout>
      </div>
    </div>
  );
}
