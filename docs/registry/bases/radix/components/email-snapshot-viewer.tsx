"use client";

import { LockIcon, MonitorIcon, SmartphoneIcon } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

import { CodeBlock } from "@/registry/bases/radix/components/code-block";
import {
  availableTabs,
  htmlToText,
  snapshotEmptyCopy,
  snapshotSrcDoc,
  type SnapshotTab,
} from "@/registry/bases/radix/components/email-snapshot-logic";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import {
  MetaItem,
  MetaList,
} from "@/registry/bases/radix/components/meta-list";
import { SegmentedControl } from "@/registry/bases/radix/components/segmented-control";
import { ViewState } from "@/registry/bases/radix/components/view-state";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/bases/radix/ui/toggle-group";

export type EmailSnapshot = {
  subject?: string;
  /** Header rows: From, To, Template, Fingerprint... */
  facts?: readonly { label: string; value: ReactNode }[];
  /** Untrusted HTML part. Rendered only inside a sandboxed iframe. */
  html?: string | null;
  text?: string | null;
  headers?: readonly { name: string; value: string }[] | null;
};

// iframes need a title; spread keeps the native-title rule (tooltips) from matching it.
const IFRAME_NAME = { title: "Email HTML preview (sandboxed)" };

const TAB_LABEL: Record<SnapshotTab, string> = {
  html: "HTML",
  text: "Plain text",
  headers: "Headers",
};

export function EmailSnapshotViewer({
  snapshot,
  loading,
  error,
  onRetry,
  defaultTab,
  emptyLabel,
  masked,
  remoteImages,
  previewHeight = 420,
  className,
}: {
  snapshot: EmailSnapshot | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  defaultTab?: SnapshotTab;
  /** Title of the state shown when `snapshot` is null. */
  emptyLabel?: string;
  /** The content exists but is hidden on purpose; says so instead of "not stored". */
  masked?: boolean;
  /** Load https images in the preview. Off by default: a remote image tells the sender the message was opened. */
  remoteImages?: boolean;
  /** Height of the HTML preview, as pixels or any CSS length. */
  previewHeight?: number | string;
  className?: string;
}) {
  const tabs = snapshot ? availableTabs(snapshot) : [];
  const [picked, setPicked] = useState<SnapshotTab | null>(defaultTab ?? null);
  const [width, setWidth] = useState<"desktop" | "mobile">("desktop");
  const tab = picked && tabs.includes(picked) ? picked : tabs[0];
  const frameId = useId();
  return (
    <ViewState
      label="email"
      count={snapshot ? 1 : 0}
      loading={loading}
      error={error}
      onRetry={onRetry}
      skeleton="cards"
      skeletonRows={1}
      emptyState={{
        ...snapshotEmptyCopy({ emptyLabel, masked }),
        ...(masked ? { icon: LockIcon } : {}),
      }}
      className={className}
    >
      {snapshot ? (
        <section
          data-slot="email-snapshot-viewer"
          aria-label="Email snapshot"
          className="grid min-w-0 gap-3"
        >
          {snapshot.facts?.length || snapshot.subject ? (
            <header className="grid gap-2 rounded-lg border border-edge bg-surface p-3 shadow-[var(--depth-sm)]">
              {snapshot.facts?.length ? (
                <MetaList>
                  {snapshot.facts.map((f) => (
                    <MetaItem key={f.label} label={f.label}>
                      {f.value}
                    </MetaItem>
                  ))}
                </MetaList>
              ) : null}
              {snapshot.subject ? (
                <h3 className="text-sm font-semibold break-words">
                  {snapshot.subject}
                </h3>
              ) : null}
            </header>
          ) : null}
          {tabs.length === 0 ? (
            <EmptyState
              title="Message has no body"
              description="No HTML, text or headers were stored."
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <SegmentedControl<SnapshotTab>
                  label="Snapshot part"
                  size="sm"
                  value={tab ?? null}
                  onChange={setPicked}
                  options={tabs.map((t) => ({ value: t, label: TAB_LABEL[t] }))}
                />
                {tab === "html" ? (
                  <ToggleGroup
                    type="single"
                    variant="outline"
                    size="sm"
                    aria-label="Preview width"
                    value={width}
                    onValueChange={(v) =>
                      v && setWidth(v as "desktop" | "mobile")
                    }
                    className="ml-auto"
                  >
                    <ToggleGroupItem value="desktop" aria-label="Desktop width">
                      <MonitorIcon aria-hidden />
                    </ToggleGroupItem>
                    <ToggleGroupItem value="mobile" aria-label="Phone width">
                      <SmartphoneIcon aria-hidden />
                    </ToggleGroupItem>
                  </ToggleGroup>
                ) : null}
              </div>
              {tab === "html" && snapshot.html ? (
                <div className="min-w-0 overflow-x-auto rounded-lg border border-edge bg-muted/40 p-3">
                  <iframe
                    id={frameId}
                    {...IFRAME_NAME}
                    sandbox=""
                    referrerPolicy="no-referrer"
                    srcDoc={snapshotSrcDoc(snapshot.html, { remoteImages })}
                    style={{
                      maxWidth: width === "mobile" ? 375 : 720,
                      height: previewHeight,
                    }}
                    className="mx-auto block w-full rounded-md border border-edge bg-white transition-[max-width] duration-[var(--dur-base)] ease-[var(--ease-out-strong)]"
                  />
                </div>
              ) : null}
              {tab === "text" ? (
                <CodeBlock
                  label="Plain text"
                  code={snapshot.text ?? htmlToText(snapshot.html ?? "")}
                />
              ) : null}
              {tab === "headers" && snapshot.headers ? (
                <CodeBlock
                  label="Headers"
                  code={snapshot.headers
                    .map((h) => `${h.name}: ${h.value}`)
                    .join("\n")}
                />
              ) : null}
            </>
          )}
        </section>
      ) : null}
    </ViewState>
  );
}
