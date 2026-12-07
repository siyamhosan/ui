"use client";

import { type ReactNode, useEffect, useRef } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import {
  focusIssueField,
  issueCountTitle,
  issueKey,
  type SaveIssue,
} from "@/registry/bases/radix/components/error-summary-logic";
import { cn } from "@/registry/bases/radix/lib/utils";

export type { SaveIssue } from "@/registry/bases/radix/components/error-summary-logic";

export function ErrorSummary({
  issues,
  title,
  focusKey,
  className,
}: {
  issues: readonly SaveIssue[];
  /** Defaults to "3 problems to fix". */
  title?: ReactNode;
  /** Change to pull focus back to the summary on a repeated failed attempt. */
  focusKey?: number | string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const has = issues.length > 0;
  useEffect(() => {
    if (has) ref.current?.focus();
  }, [has, focusKey]);
  if (!has) return null;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      data-slot="error-summary"
      className={cn("min-w-0 outline-none", className)}
    >
      <Callout tone="error" title={title ?? issueCountTitle(issues.length)}>
        <ul className="list-disc pl-4">
          {issues.map((issue, i) => (
            <li key={issueKey(issue, i)} className="break-words">
              {issue.fieldId ? (
                <a
                  href={`#${issue.fieldId}`}
                  className="underline underline-offset-2"
                  onClick={(e) => {
                    if (
                      issue.fieldId &&
                      focusIssueField(issue.fieldId, document)
                    )
                      e.preventDefault();
                  }}
                >
                  {issue.message}
                </a>
              ) : (
                issue.message
              )}
            </li>
          ))}
        </ul>
      </Callout>
    </div>
  );
}
