"use client";

import { MonitorIcon, RefreshCwIcon, SmartphoneIcon } from "lucide-react";
import { type FormEvent, type ReactNode, useState } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import {
  isValidEmail,
  type PreviewViewport,
  testSendMessage,
  VIEWPORT_WIDTH,
} from "@/registry/bases/radix/components/content-preview-pane-logic";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import {
  MetaItem,
  MetaList,
} from "@/registry/bases/radix/components/meta-list";
import { TextField } from "@/registry/bases/radix/components/text-field";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/bases/radix/ui/toggle-group";

export function ContentPreviewPane({
  kind,
  meta,
  subject,
  body,
  loading,
  stale,
  error,
  onRefresh,
  onSendTest,
  className,
}: {
  kind: "email" | "post";
  /** Header rows, e.g. From / To. */
  meta?: readonly { label: string; value: ReactNode }[];
  subject?: string;
  /** Null renders the empty state. */
  body: ReactNode | null;
  loading?: boolean;
  /** The draft changed after this preview was built. */
  stale?: boolean;
  /** The preview could not be built; the last frame stays below. */
  error?: string | null;
  onRefresh?: () => void;
  /** Email only. Reject to show the error. */
  onSendTest?: (to: string) => Promise<void>;
  className?: string;
}) {
  const [viewport, setViewport] = useState<PreviewViewport>("desktop");
  return (
    <section
      data-slot="content-preview-pane"
      aria-label={kind === "email" ? "Email preview" : "Post preview"}
      aria-busy={loading || undefined}
      className={cn("grid min-w-0 gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          aria-label="Preview width"
          value={viewport}
          onValueChange={(v) => v && setViewport(v as PreviewViewport)}
        >
          <ToggleGroupItem value="desktop" aria-label="Desktop width">
            <MonitorIcon aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem value="mobile" aria-label="Phone width">
            <SmartphoneIcon aria-hidden />
          </ToggleGroupItem>
        </ToggleGroup>
        {onRefresh ? (
          <LoadingButton
            size="sm"
            variant="outline"
            loading={loading}
            loadingText="Refreshing"
            onClick={onRefresh}
            className="ml-auto"
          >
            <RefreshCwIcon aria-hidden />
            Refresh preview
          </LoadingButton>
        ) : null}
      </div>

      {error ? (
        <Callout tone="error" compact title="Could not build the preview">
          {error}
        </Callout>
      ) : null}

      {stale && !error ? (
        <Callout tone="warning" compact>
          This preview is out of date. Refresh to see your latest changes.
        </Callout>
      ) : null}

      <div className="min-w-0 overflow-x-auto rounded-lg border border-edge bg-muted/40 p-3">
        <article
          data-viewport={viewport}
          style={{ maxWidth: VIEWPORT_WIDTH[viewport] }}
          className="mx-auto min-w-0 overflow-hidden rounded-md border border-edge bg-card text-card-foreground shadow-[var(--depth-sm)] transition-[max-width] duration-[var(--dur-base)] ease-[var(--ease-out-strong)] motion-reduce:transition-none"
        >
          {meta?.length || subject ? (
            <header className="grid gap-2 border-b border-edge p-3">
              {meta?.length ? (
                <MetaList>
                  {meta.map((m) => (
                    <MetaItem key={m.label} label={m.label}>
                      {m.value}
                    </MetaItem>
                  ))}
                </MetaList>
              ) : null}
              {subject ? (
                <h3 className="text-sm font-semibold break-words">{subject}</h3>
              ) : null}
            </header>
          ) : null}
          <div className="p-4 text-sm break-words">
            {loading ? (
              <div aria-hidden className="grid gap-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ) : body === null ? (
              <EmptyState
                bordered={false}
                title="Nothing to preview yet"
                description="Write a subject and message to see how it will look."
              />
            ) : (
              body
            )}
          </div>
        </article>
      </div>

      {kind === "email" && onSendTest ? (
        <TestSend onSendTest={onSendTest} />
      ) : null}
    </section>
  );
}

function TestSend({
  onSendTest,
}: {
  onSendTest: (to: string) => Promise<void>;
}) {
  const [to, setTo] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">(
    "idle",
  );
  const [error, setError] = useState<string>();
  const valid = isValidEmail(to);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || status === "sending") return;
    setStatus("sending");
    setError(undefined);
    try {
      await onSendTest(to.trim());
      setStatus("sent");
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : undefined);
      setStatus("failed");
    }
  }

  return (
    <form
      onSubmit={submit}
      className="flex flex-wrap items-end gap-2"
      aria-label="Send a test email"
    >
      <TextField
        label="Send a test to"
        type="email"
        value={to}
        onChange={(v) => {
          setTo(v);
          if (status !== "sending") setStatus("idle");
        }}
        placeholder="you@example.com"
        error={status === "failed" ? (error ?? "Could not send") : undefined}
        className="min-w-56 flex-1"
      />
      <LoadingButton
        type="submit"
        size="sm"
        variant="outline"
        loading={status === "sending"}
        loadingText="Sending"
        disabled={!valid}
      >
        Send test
      </LoadingButton>
      <output aria-live="polite" className="sr-only">
        {testSendMessage(status, to.trim(), error)}
      </output>
      {status === "sent" ? (
        <p aria-hidden className="basis-full text-xs text-success">
          Test sent to {to.trim()}
        </p>
      ) : null}
    </form>
  );
}
