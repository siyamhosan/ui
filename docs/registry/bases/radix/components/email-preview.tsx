"use client";

import { LockIcon, MonitorIcon, SmartphoneIcon } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

import { CodeBlock } from "@/registry/bases/radix/components/code-block";
import {
  availableTabs,
  emailEmptyCopy,
  emailSrcDoc,
  type EmailTab,
  htmlToText,
} from "@/registry/bases/radix/components/email-preview-logic";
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

export type EmailMessage = {
  subject?: string;
  /** Header rows: From, To, Date. */
  facts?: readonly { label: string; value: ReactNode }[];
  /** Untrusted HTML part. Rendered only inside a sandboxed iframe. */
  html?: string | null;
  text?: string | null;
  headers?: readonly { name: string; value: string }[] | null;
};

// iframes need a title; spread keeps the native-title rule (tooltips) from matching it.
const IFRAME_NAME = { title: "Email HTML preview (sandboxed)" };

const TAB_LABEL: Record<EmailTab, string> = {
  html: "HTML",
  text: "Plain text",
  headers: "Headers",
};

export function EmailPreview({
  message,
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
  message: EmailMessage | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  defaultTab?: EmailTab;
  /** Title of the state shown when `message` is null. */
  emptyLabel?: string;
  /** The content exists but is hidden on purpose; says so instead of "no message". */
  masked?: boolean;
  /** Load https images in the preview. Off by default: a remote image tells the sender the message was opened. */
  remoteImages?: boolean;
  /** Height of the HTML preview, as pixels or any CSS length. */
  previewHeight?: number | string;
  className?: string;
}) {
  const tabs = message ? availableTabs(message) : [];
  const [picked, setPicked] = useState<EmailTab | null>(defaultTab ?? null);
  const [width, setWidth] = useState<"desktop" | "mobile">("desktop");
  const tab = picked && tabs.includes(picked) ? picked : tabs[0];
  const frameId = useId();
  return (
    <ViewState
      label="email"
      count={message ? 1 : 0}
      loading={loading}
      error={error}
      onRetry={onRetry}
      skeleton="cards"
      skeletonRows={1}
      emptyState={{
        ...emailEmptyCopy({ emptyLabel, masked }),
        ...(masked ? { icon: LockIcon } : {}),
      }}
      className={className}
    >
      {message ? (
        <section
          data-slot="email-preview"
          aria-label="Email preview"
          className="grid min-w-0 gap-3"
        >
          {message.facts?.length || message.subject ? (
            <header className="grid gap-2 rounded-lg border border-edge bg-surface p-3 shadow-[var(--depth-sm)]">
              {message.facts?.length ? (
                <MetaList>
                  {message.facts.map((f) => (
                    <MetaItem key={f.label} label={f.label}>
                      {f.value}
                    </MetaItem>
                  ))}
                </MetaList>
              ) : null}
              {message.subject ? (
                <h3 className="text-sm font-semibold break-words">
                  {message.subject}
                </h3>
              ) : null}
            </header>
          ) : null}
          {tabs.length === 0 ? (
            <EmptyState
              title="Message has no body"
              description="The message has no HTML, text or headers."
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <SegmentedControl<EmailTab>
                  label="Message part"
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
              {tab === "html" && message.html ? (
                <div className="min-w-0 overflow-x-auto rounded-lg border border-edge bg-muted/40 p-3">
                  <iframe
                    id={frameId}
                    {...IFRAME_NAME}
                    sandbox=""
                    referrerPolicy="no-referrer"
                    srcDoc={emailSrcDoc(message.html, { remoteImages })}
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
                  code={message.text ?? htmlToText(message.html ?? "")}
                />
              ) : null}
              {tab === "headers" && message.headers ? (
                <CodeBlock
                  label="Headers"
                  code={message.headers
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
