"use client";

import { type FormEvent, type ReactNode, useId } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import {
  canSave,
  footerParts,
  startSave,
} from "@/registry/bases/radix/components/settings-section-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type SettingsSectionProps = {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  /** Form has unsaved edits. Enables Save/Discard and shows the notice. */
  dirty: boolean;
  saving?: boolean;
  /** Message from the failed save; shown above the footer. */
  error?: string | null;
  /** Blocks edits and saving (read-only role). */
  disabled?: boolean;
  /** Why the draft cannot be saved yet, naming the section and field. Disables Save with it. */
  blockedReason?: string | null;
  /** Footer sticks to the viewport bottom while the card is taller than the screen. */
  sticky?: boolean;
  saveLabel?: string;
  discardLabel?: string;
  /** Title of the error notice shown when a save fails. */
  errorTitle?: string;
  onSave(): void | Promise<void>;
  onDiscard(): void;
  /** Extra footer actions, shown left of Discard and Save; they stay usable while saving. */
  footerExtra?: ReactNode;
  /** `stacked` (default) is a titled card; `split` puts the title beside the card from lg up. */
  layout?: "stacked" | "split";
  /** Show the Save/Discard bar (default). False for sections that save elsewhere (autosave, own button). */
  saveBar?: boolean;
  className?: string;
};

export function SettingsSection({
  title,
  description,
  children,
  dirty,
  saving,
  error,
  disabled,
  blockedReason,
  sticky,
  saveLabel = "Save changes",
  discardLabel = "Discard",
  errorTitle = "Could not save",
  onSave,
  onDiscard,
  footerExtra,
  layout = "stacked",
  saveBar = true,
  className,
}: SettingsSectionProps) {
  const titleId = useId();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (canSave({ dirty, saving, disabled, blocked: blockedReason }))
      void startSave(onSave);
  };
  const parts = footerParts({ saveBar, hasExtra: Boolean(footerExtra) });
  const split = layout === "split";
  const footer = parts.any ? (
    <>
      {parts.bar ? (
        <output
          aria-live="polite"
          className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground"
        >
          {dirty ? (
            <>
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-full bg-warning"
              />
              Unsaved changes
            </>
          ) : (
            <span className="sr-only">All changes saved</span>
          )}
        </output>
      ) : null}
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
        {footerExtra}
        {parts.bar ? (
          <>
            <Button
              type="button"
              variant="ghost"
              disabled={!dirty || saving}
              onClick={onDiscard}
            >
              {discardLabel}
            </Button>
            <LoadingButton
              type="submit"
              loading={saving}
              loadingText="Saving…"
              reason={
                disabled
                  ? "This section is read-only for you."
                  : !dirty
                    ? "Nothing has changed yet."
                    : (blockedReason ?? undefined)
              }
            >
              {saveLabel}
            </LoadingButton>
          </>
        ) : null}
      </div>
    </>
  ) : null;
  const footerClass = cn(
    "flex flex-wrap items-center justify-between gap-3",
    sticky && "sticky bottom-0 z-10",
  );
  const body = (
    <>
      <fieldset
        disabled={disabled || saving}
        className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0"
      >
        {children}
      </fieldset>
      {error ? (
        <Callout tone="error" title={errorTitle}>
          {error}
        </Callout>
      ) : null}
    </>
  );
  // Without a save bar there is nothing to submit: render a plain section so
  // a child with its own form (e.g. HostnameManager) is not a nested form.
  const Root = saveBar ? "form" : "section";
  return (
    <Root
      data-slot="settings-section"
      data-layout={layout}
      data-dirty={dirty || undefined}
      aria-labelledby={titleId}
      aria-busy={saving || undefined}
      onSubmit={saveBar ? submit : undefined}
      className={cn(
        split &&
          "grid min-w-0 gap-4 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-8",
        className,
      )}
    >
      {split ? (
        <>
          <div className="min-w-0">
            <h2 id={titleId} className="text-sm font-semibold text-pretty">
              {title}
            </h2>
            {description ? (
              <p className="text-xs text-muted-foreground">{description}</p>
            ) : null}
          </div>
          <div className="min-w-0 rounded-xl border border-edge bg-card text-card-foreground shadow-[var(--depth-md)]">
            <div className="grid gap-4 p-4 sm:p-5">{body}</div>
            {footer ? (
              <div
                className={cn(
                  "rounded-b-xl border-t border-edge bg-card px-4 py-3",
                  footerClass,
                )}
              >
                {footer}
              </div>
            ) : null}
          </div>
        </>
      ) : (
        <SectionCard
          title={title}
          titleId={titleId}
          description={description}
          bodyClassName="grid gap-4 p-4 sm:p-5"
          footerClassName={footerClass}
          footer={footer}
        >
          {body}
        </SectionCard>
      )}
    </Root>
  );
}
