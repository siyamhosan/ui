"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useId, useMemo, useState } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import { CodeBlock } from "@/registry/bases/radix/components/code-block";
import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import {
  headersText,
  prettyJson,
  redactValue,
} from "@/registry/bases/radix/components/payload-logic";
import { ReasonField } from "@/registry/bases/radix/components/reason-field";
import { reasonProblem } from "@/registry/bases/radix/components/reason-field-logic";
import { SegmentedControl } from "@/registry/bases/radix/components/segmented-control";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import { cn } from "@/registry/bases/radix/lib/utils";

type Part = "body" | "headers";
type Header = { name: string; value: string };

export type RawPayload = { payload: unknown; headers?: readonly Header[] };

const REASON_MIN = 8;

function parseMaybeJson(payload: unknown): unknown {
  if (typeof payload !== "string") return payload;
  try {
    return JSON.parse(payload) as unknown;
  } catch {
    return payload;
  }
}

export function ProviderPayloadViewer({
  payload,
  headers,
  hiddenCount,
  ids,
  label = "Payload",
  loading,
  error,
  onRetry,
  onReveal,
  revealDisabledReason,
  className,
}: {
  /** Redacted value or JSON string (a raw one still works, deprecated). */
  payload: unknown;
  headers?: readonly Header[];
  /** How many values the server already hid, when it counts them. */
  hiddenCount?: number;
  /** Provider ids worth copying on their own, e.g. message id. */
  ids?: readonly { label: string; value: string }[];
  label?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  /** Resolves after the audit record is written; rejecting keeps values hidden. */
  onReveal?: (reason: string) => void | RawPayload | Promise<void | RawPayload>;
  revealDisabledReason?: string;
  className?: string;
}) {
  const [part, setPart] = useState<Part>("body");
  const [revealed, setRevealed] = useState(false);
  const [raw, setRaw] = useState<RawPayload | null>(null);
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const [showReasonError, setShowReasonError] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [revealError, setRevealError] = useState<string>();
  const reasonId = useId();
  const disabledId = useId();

  const parsed = useMemo(() => parseMaybeJson(payload), [payload]);
  const body = useMemo(() => redactValue(parsed), [parsed]);
  const head = useMemo(() => headersText(headers ?? [], true), [headers]);
  const hidden = Math.max(
    body.count + head.count,
    (hiddenCount ?? 0) > 0 ? (hiddenCount ?? 0) : 0,
  );

  const rawBody = raw ? parseMaybeJson(raw.payload) : parsed;
  const rawHeaders = raw?.headers ?? headers ?? [];
  const shownBody = prettyJson(revealed ? rawBody : body.value);
  const shownHeaders = revealed
    ? headersText(rawHeaders, false).text
    : head.text;

  function hide() {
    setRevealed(false);
    setRaw(null);
  }

  async function reveal() {
    const problem = reasonProblem({
      reason,
      required: true,
      minLength: REASON_MIN,
    });
    if (problem) return setShowReasonError(true);
    setRevealError(undefined);
    setRevealing(true);
    try {
      const out = await onReveal?.(reason.trim());
      setRaw(out && typeof out === "object" && "payload" in out ? out : null);
      setRevealed(true);
      setAsking(false);
      setReason("");
      setShowReasonError(false);
    } catch (error_) {
      setRevealError(
        error_ instanceof Error ? error_.message : "Reveal was refused",
      );
    } finally {
      setRevealing(false);
    }
  }

  function toggle() {
    if (revealed) return hide();
    setRevealError(undefined);
    setAsking((v) => !v);
  }

  const options: { value: Part; label: string }[] = [
    { value: "body", label: "Body" },
  ];
  if (headers?.length) options.push({ value: "headers", label: "Headers" });

  return (
    <ViewState
      label="payload"
      count={payload === undefined || payload === null ? 0 : 1}
      loading={loading}
      error={error}
      onRetry={onRetry}
      skeleton="cards"
      skeletonRows={1}
      emptyState={{
        title: "No payload recorded",
        description: "The provider call stored nothing to show.",
      }}
      className={className}
    >
      <section
        data-slot="provider-payload-viewer"
        aria-label={label}
        className="grid min-w-0 gap-3"
      >
        <div className="flex flex-wrap items-center gap-2">
          {options.length > 1 ? (
            <SegmentedControl<Part>
              label="Payload part"
              size="sm"
              value={part}
              onChange={setPart}
              options={options}
            />
          ) : null}
          {hidden > 0 ? (
            <LoadingButton
              size="sm"
              variant="outline"
              className="ml-auto"
              loading={revealing && !asking}
              loadingText="Revealing"
              disabled={!!revealDisabledReason}
              aria-expanded={revealed ? undefined : asking}
              aria-controls={asking ? reasonId : undefined}
              aria-describedby={revealDisabledReason ? disabledId : undefined}
              onClick={toggle}
            >
              {revealed ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
              {revealed ? "Hide sensitive values" : "Show sensitive values"}
            </LoadingButton>
          ) : null}
        </div>
        {revealDisabledReason && hidden > 0 ? (
          <p id={disabledId} className="text-xs text-muted-foreground">
            {revealDisabledReason}
          </p>
        ) : null}
        {asking && !revealed ? (
          <form
            id={reasonId}
            aria-label="Reason for showing sensitive values"
            className="grid gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void reveal();
            }}
          >
            <ReasonField
              label="Reason for showing sensitive values"
              description="Recorded in the audit log."
              multiline={false}
              minLength={REASON_MIN}
              value={reason}
              onChange={setReason}
              showError={showReasonError}
              disabled={revealing}
            />
            <div className="flex gap-2">
              <LoadingButton
                type="submit"
                size="sm"
                loading={revealing}
                loadingText="Revealing"
              >
                Show values
              </LoadingButton>
              <LoadingButton
                type="button"
                size="sm"
                variant="ghost"
                disabled={revealing}
                onClick={() => {
                  setAsking(false);
                  setRevealError(undefined);
                }}
              >
                Cancel
              </LoadingButton>
            </div>
          </form>
        ) : null}
        {revealError ? (
          <Callout tone="error" compact title="Could not reveal">
            {revealError}
          </Callout>
        ) : null}
        {hidden > 0 && !revealed ? (
          <Callout tone="info" compact>
            {hidden} sensitive {hidden === 1 ? "value is" : "values are"}{" "}
            hidden.
          </Callout>
        ) : null}
        <CodeBlock
          label={part === "body" ? label : "Headers"}
          code={part === "body" ? shownBody : shownHeaders}
        />
        {ids?.length ? (
          <ul aria-label="Provider ids" className={cn("grid gap-1.5 text-xs")}>
            {ids.map((i) => (
              <li key={i.label} className="flex min-w-0 items-center gap-2">
                <span className="w-28 shrink-0 text-muted-foreground">
                  {i.label}
                </span>
                <code
                  title={i.value}
                  className="min-w-0 truncate font-mono text-foreground"
                >
                  {i.value}
                </code>
                <CopyButton value={i.value} label={`Copy ${i.label}`} />
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </ViewState>
  );
}
