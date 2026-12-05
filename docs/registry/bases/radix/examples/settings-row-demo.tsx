"use client";

import { useState } from "react";

import { SectionCard } from "@/registry/bases/radix/components/section-card";
import {
  SettingsRow,
  SettingsRowList,
} from "@/registry/bases/radix/components/settings-row";
import { SwitchField } from "@/registry/bases/radix/components/switch-field";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { Button } from "@/registry/bases/radix/ui/button";

export default function SettingsRowDemo() {
  const [name, setName] = useState("Spring Cup");
  const [requireId, setRequireId] = useState(true);

  return (
    <SectionCard
      title="Details"
      bodyClassName="p-4"
      className="w-full max-w-2xl"
    >
      <SettingsRowList>
        <TextField
          orientation="horizontal"
          label="Event name"
          description="The name players see."
          required
          value={name}
          onChange={setName}
        />
        <SwitchField
          label="Players must upload an ID"
          description="Checked before you approve a registration."
          checked={requireId}
          onChange={setRequireId}
        />
        <SettingsRow
          label="Short name"
          description="Used in links. Ask an administrator to change it."
        >
          <code className="w-fit rounded bg-surface-sunken px-1.5 py-0.5 font-mono text-sm">
            spring-cup
          </code>
        </SettingsRow>
        <SettingsRow
          label="Password"
          description="The password you use to sign in."
          align="end"
        >
          <Button variant="outline" size="sm">
            Change password
          </Button>
        </SettingsRow>
      </SettingsRowList>
    </SectionCard>
  );
}
