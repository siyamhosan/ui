"use client";

import { useState } from "react";

import {
  EditorLayout,
  type EditorState,
} from "@/registry/bases/radix/components/editor-layout";
import { SegmentedControl } from "@/registry/bases/radix/components/segmented-control";
import { TextField } from "@/registry/bases/radix/components/text-field";

type Which = "loading" | "error" | "forbidden" | "read-only";

export default function EditorLayoutStatesDemo() {
  const [which, setWhich] = useState<Which>("loading");
  const [retrying, setRetrying] = useState(false);

  const state: EditorState =
    which === "loading"
      ? { kind: "loading" }
      : which === "error"
        ? {
            kind: "error",
            message: "The project could not be loaded.",
            retrying,
            onRetry: () => {
              setRetrying(true);
              setTimeout(() => setRetrying(false), 800);
            },
          }
        : which === "forbidden"
          ? { kind: "forbidden", requirement: "Project admin" }
          : { kind: "ready" };

  return (
    <div className="grid w-full gap-3">
      <SegmentedControl<Which>
        label="State"
        value={which}
        onChange={setWhich}
        options={[
          { value: "loading", label: "Loading" },
          { value: "error", label: "Error" },
          { value: "forbidden", label: "Forbidden" },
          { value: "read-only", label: "Read-only" },
        ]}
      />
      <div className="h-[420px] overflow-auto rounded-lg border border-edge">
        <EditorLayout
          title="Project settings"
          back={{ href: "#", label: "Projects" }}
          dirty={false}
          onSave={() => {}}
          onDiscard={() => {}}
          state={state}
          readOnly={
            which === "read-only"
              ? { reason: "This project is archived and cannot be edited." }
              : false
          }
          sections={[
            { id: "states-details", label: "Details" },
            { id: "states-billing", label: "Billing" },
          ]}
        >
          <EditorLayout.Section id="states-details" title="Details">
            <TextField
              label="Name"
              value="Harbor Redesign"
              onChange={() => {}}
            />
          </EditorLayout.Section>
          <EditorLayout.Section id="states-billing" title="Billing">
            <TextField label="Plan" value="Team" onChange={() => {}} />
          </EditorLayout.Section>
        </EditorLayout>
      </div>
    </div>
  );
}
