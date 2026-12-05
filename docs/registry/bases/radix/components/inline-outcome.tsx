"use client";

import type { ReactNode } from "react";

import { CheckIcon, TriangleAlertIcon } from "lucide-react";

import { cn } from "@/registry/bases/radix/lib/utils";

/** What an action did: it worked, was refused, or ran with nothing to do (`note`, e.g. "You run no groups here"). */
export type Outcome = {
  tone: "success" | "error" | "note";
  text: string;
} | null;

export const succeeded = (text: string): Outcome => ({ tone: "success", text });
/** The action ran but did not do what was asked: shown as an error. */
export const refused = (text: string): Outcome => ({ tone: "error", text });
/** The action ran and had nothing to do: shown quietly, without a check mark. */
export const noted = (text: string): Outcome => ({ tone: "note", text });
export const failed = (error: unknown): Outcome => ({
  tone: "error",
  text: error instanceof Error ? error.message : String(error),
});

export function InlineOutcome({
  outcome,
  idle,
  className,
}: {
  outcome: Outcome;
  /** Shown when nothing has happened yet, e.g. "Not emailed yet". */
  idle?: ReactNode;
  className?: string;
}) {
  if (outcome?.tone === "error")
    return (
      <p
        role="alert"
        data-slot="inline-outcome"
        data-tone="error"
        className={cn(
          "flex items-start gap-1.5 text-sm text-destructive",
          className,
        )}
      >
        <TriangleAlertIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        {outcome.text}
      </p>
    );
  const success = outcome?.tone === "success";
  return (
    <output
      aria-live="polite"
      data-slot="inline-outcome"
      data-tone={outcome?.tone ?? "idle"}
      className={cn(
        "flex items-center gap-1.5 text-sm",
        success ? "text-success" : "text-muted-foreground",
        className,
      )}
    >
      {outcome?.tone === "note" ? (
        outcome.text
      ) : success ? (
        <>
          <CheckIcon className="size-3.5 shrink-0" aria-hidden />
          {outcome.text}
        </>
      ) : (
        idle
      )}
    </output>
  );
}
