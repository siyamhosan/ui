"use client";

import { UsersIcon } from "lucide-react";

import {
  type AudiencePreview,
  audienceStatus,
  recipientText,
  sampleText,
} from "@/registry/bases/radix/components/audience-logic";
import { Callout } from "@/registry/bases/radix/components/callout";
import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import {
  MultiSelectField,
  SelectField,
  type SelectOption,
} from "@/registry/bases/radix/components/select-field";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { AudiencePreview } from "@/registry/bases/radix/components/audience-logic";

export type AudienceMode = {
  value: string;
  label: string;
  description?: string;
  /** Show the value picker for this mode (specific teams, roles...). */
  needsValues?: boolean;
};

export function AudienceSelectorPreview({
  modes,
  mode,
  onModeChange,
  valueOptions,
  values,
  onValuesChange,
  valuesLabel = "Include",
  preview,
  previewing,
  error,
  stale,
  onPreview,
  disabled,
  recipientNoun,
  className,
}: {
  modes: readonly AudienceMode[];
  mode: string;
  onModeChange: (mode: string) => void;
  valueOptions?: readonly SelectOption[];
  values?: readonly string[];
  onValuesChange?: (values: string[]) => void;
  valuesLabel?: string;
  preview?: AudiencePreview | null;
  previewing?: boolean;
  /** The preview request failed. */
  error?: string | null;
  /** The selection changed after `preview` was built. */
  stale?: boolean;
  onPreview: () => void;
  disabled?: boolean;
  /** Singular noun for the count, e.g. "team". Default "recipient". */
  recipientNoun?: string;
  className?: string;
}) {
  const current = modes.find((m) => m.value === mode);
  const status = audienceStatus({ preview, previewing, error, stale });
  const needsValues = current?.needsValues && valueOptions && onValuesChange;
  const emptySelection = !!needsValues && (values?.length ?? 0) === 0;
  return (
    <section
      data-slot="audience-selector-preview"
      data-status={status}
      aria-label="Audience"
      aria-busy={previewing || undefined}
      className={cn(
        "grid min-w-0 gap-3 rounded-lg border border-edge bg-surface p-4 shadow-[var(--depth-md)]",
        className,
      )}
    >
      <SelectField
        label="Audience"
        description={current?.description}
        value={mode}
        onChange={onModeChange}
        disabled={disabled}
        options={modes.map((m) => ({ value: m.value, label: m.label }))}
      />
      {needsValues ? (
        <MultiSelectField
          label={valuesLabel}
          value={[...(values ?? [])]}
          onChange={onValuesChange}
          options={valueOptions}
          disabled={disabled}
          error={emptySelection ? "Pick at least one" : undefined}
        />
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <LoadingButton
          size="sm"
          variant="outline"
          loading={previewing}
          loadingText="Resolving"
          disabled={disabled || emptySelection}
          onClick={onPreview}
        >
          <UsersIcon aria-hidden />
          {preview ? "Refresh preview" : "Preview audience"}
        </LoadingButton>
      </div>
      <div aria-live="polite" className="grid gap-2">
        {status === "stale" ? (
          <Callout tone="warning" compact>
            The audience changed since this preview. Preview again before
            sending.
          </Callout>
        ) : null}
        {status === "error" ? (
          <Callout tone="error" compact title="Could not resolve the audience">
            {error}
          </Callout>
        ) : null}
        {preview && status !== "error" && status !== "loading" ? (
          <div
            className={cn(
              "grid gap-1.5 rounded-md border border-edge bg-muted/30 p-3 text-sm",
              status === "stale" && "opacity-60",
            )}
          >
            <p className="font-medium tabular-nums">
              {recipientText(preview.count, recipientNoun)}
            </p>
            {preview.sample?.length ? (
              <p className="truncate text-xs text-muted-foreground">
                {sampleText(preview.sample, preview.count)}
              </p>
            ) : null}
            {preview.fingerprint ? (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                Fingerprint{" "}
                <CopyButton
                  value={preview.fingerprint}
                  label="Copy audience fingerprint"
                />
              </p>
            ) : null}
          </div>
        ) : null}
        {status === "blocked" && preview?.blocked ? (
          <Callout tone="error" compact title="Cannot send to this audience">
            {preview.blocked}
          </Callout>
        ) : null}
        {status === "empty" ? (
          <Callout tone="warning" compact>
            Nobody matches this audience yet.
          </Callout>
        ) : null}
        {status === "ready" ? (
          <Callout tone="success" compact>
            Ready to send to {recipientText(preview?.count ?? 0, recipientNoun)}
            .
          </Callout>
        ) : null}
      </div>
    </section>
  );
}
