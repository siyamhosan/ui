"use client";

import { useState } from "react";

import { AppShell } from "@/registry/bases/radix/components/app-shell";
import { FormLayout } from "@/registry/bases/radix/components/form-layout";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { TextAreaField } from "@/registry/bases/radix/components/textarea-field";

const GROUPS = ["Basics", "Schedule", "People", "Notes"];

export default function FormLayoutLongDemo() {
  const [values, setValues] = useState<Record<string, string>>({});
  const set = (key: string) => (value: string) =>
    setValues((v) => ({ ...v, [key]: value }));

  return (
    <div className="h-[460px] w-full overflow-hidden rounded-lg border border-edge">
      <AppShell contained>
        <AppShell.Header
          start={<span className="text-sm font-medium">Tasks</span>}
        />
        <AppShell.Main width="form">
          <FormLayout
            header={{
              title: "Create a task",
              back: { href: "#", label: "Back to tasks" },
            }}
            onSubmit={(e) => e.preventDefault()}
            dirty={Object.values(values).some(Boolean)}
          >
            {GROUPS.map((group) => (
              <FormLayout.Section key={group} title={group} number="auto">
                <TextField
                  label={`${group} title`}
                  value={values[`${group}-a`] ?? ""}
                  onChange={set(`${group}-a`)}
                />
                <TextField
                  label={`${group} reference`}
                  optional
                  value={values[`${group}-b`] ?? ""}
                  onChange={set(`${group}-b`)}
                />
                <TextAreaField
                  label={`${group} details`}
                  optional
                  value={values[`${group}-c`] ?? ""}
                  onChange={set(`${group}-c`)}
                />
              </FormLayout.Section>
            ))}
            <FormLayout.Actions
              primary={{ label: "Create task" }}
              secondary={{ label: "Cancel", href: "#" }}
              hint="Scroll: the actions stay in view until the end of the form."
            />
          </FormLayout>
        </AppShell.Main>
      </AppShell>
    </div>
  );
}
