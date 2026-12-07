"use client";

import { LockIcon, PowerOffIcon } from "lucide-react";
import {
  cloneElement,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";

import {
  defaultCopy,
  type GateMode,
  type GateReason,
  requestSentence,
  resolveGate,
} from "@/registry/bases/radix/components/access-gate-logic";
import { Callout } from "@/registry/bases/radix/components/callout";
import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { Hint } from "@/registry/bases/radix/components/hint";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

type AccessGateProps = {
  allowed: boolean;
  /** How a denial shows. Defaults to hide. */
  mode?: GateMode;
  /** Picks the icon and default wording. */
  reason?: GateReason;
  /** Human name of what is missing, such as "Billing access", never a slug. */
  requirement?: string;
  title?: string;
  /** Panel body, the disable reason and the read-only banner text. */
  description?: ReactNode;
  /** Sentence people can copy to ask an admin; "{requirement}" is replaced. */
  requestText?: string | ((requirement: string) => string);
  /** Primary action in the panel. Pass it only when the person can use it. */
  action?: { label: string; href?: string; onClick?: () => void };
  /** Replaces the read-only banner, or false to hide it. */
  banner?: ReactNode | false;
  /** True while permissions load; shows `fallback` and never flashes content. */
  loading?: boolean;
  fallback?: ReactNode;
  className?: string;
  children: ReactNode;
};

const READONLY_TEXT = "You can view these settings but not change them.";
const TEXT_INPUT =
  /^(text|search|email|url|tel|password|number|date|time|datetime-local|month|week)$/;

function ReadOnlyRegion({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const touched: { el: HTMLElement; attr: "readonly" | "disabled" }[] = [];
    const seen = new Set<HTMLElement>();
    const lock = () => {
      for (const el of root.querySelectorAll<HTMLElement>(
        "input, textarea, select, button",
      )) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (el.hasAttribute("readonly") || el.hasAttribute("disabled"))
          continue;
        const editable =
          el instanceof HTMLTextAreaElement ||
          (el instanceof HTMLInputElement && TEXT_INPUT.test(el.type));
        const attr = editable ? "readonly" : "disabled";
        el.setAttribute(attr, "");
        touched.push({ el, attr });
      }
    };
    lock();
    const observer = new MutationObserver(lock);
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      for (const { el, attr } of touched) el.removeAttribute(attr);
    };
  }, []);
  return (
    <div ref={ref} data-slot="access-gate-readonly" className={className}>
      {children}
    </div>
  );
}

function AccessGate({
  allowed,
  mode = "hide",
  reason = "no-permission",
  requirement,
  title,
  description,
  requestText,
  action,
  banner,
  loading,
  fallback,
  className,
  children,
}: AccessGateProps) {
  const reasonId = useId();
  const state = resolveGate({ allowed, mode, loading });
  const copy = defaultCopy(reason, requirement);

  if (state === "pass") return <>{children}</>;
  if (state === "hide") return null;
  if (state === "pending")
    return (
      fallback ?? (
        <output aria-busy="true" className="block">
          <span className="sr-only">Checking access</span>
          <Skeleton className="h-9 w-full" />
        </output>
      )
    );

  if (state === "disable") {
    const text = description ?? copy.description;
    const child = children as ReactElement<{
      onClick?: (event: MouseEvent) => void;
      className?: string;
    }>;
    return (
      <Hint content={text}>
        <span className="inline-flex min-w-0 flex-col">
          {cloneElement(child, {
            "aria-disabled": true,
            "aria-describedby": reasonId,
            "data-disabled": "",
            className: cn(
              child.props.className,
              "cursor-not-allowed opacity-50",
            ),
            onClick: (event: MouseEvent) => {
              event.preventDefault();
              event.stopPropagation();
            },
          } as object)}
          <span id={reasonId} className="sr-only">
            {text}
          </span>
        </span>
      </Hint>
    );
  }

  if (state === "readonly") {
    return (
      <div
        data-slot="access-gate"
        data-state="readonly"
        className={cn("grid gap-4", className)}
      >
        {banner === false ? null : (
          <div role="note">
            <Callout tone="info" compact>
              {banner ?? description ?? READONLY_TEXT}
            </Callout>
          </div>
        )}
        <ReadOnlyRegion>{children}</ReadOnlyRegion>
      </div>
    );
  }

  const Icon = reason === "feature-off" ? PowerOffIcon : LockIcon;
  const heading = title ?? copy.title;
  const sentence = requestSentence(requestText, requirement);
  return (
    <section
      aria-label={heading}
      data-slot="access-gate"
      data-state="panel"
      data-reason={reason}
      className={cn(
        "flex min-h-[50dvh] items-center justify-center",
        className,
      )}
    >
      <EmptyState
        size="md"
        headingLevel="h2"
        icon={Icon}
        tone={reason === "feature-off" ? "neutral" : "warning"}
        title={heading}
        description={description ?? copy.description}
        className="max-w-lg"
        actions={
          <div className="grid w-full justify-items-center gap-3">
            {action ? (
              action.href ? (
                <Button asChild>
                  <a href={action.href} onClick={action.onClick}>
                    {action.label}
                  </a>
                </Button>
              ) : (
                <Button type="button" onClick={action.onClick}>
                  {action.label}
                </Button>
              )
            ) : (
              <>
                <p
                  data-slot="access-gate-request"
                  className="max-w-full rounded-md border border-edge bg-muted/40 px-3 py-2 text-sm break-words select-all"
                >
                  {sentence}
                </p>
                <CopyButton
                  variant="text"
                  label="Copy request"
                  value={sentence}
                />
              </>
            )}
          </div>
        }
      />
    </section>
  );
}

export { AccessGate };
export type { AccessGateProps };
