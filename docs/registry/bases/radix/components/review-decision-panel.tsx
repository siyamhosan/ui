"use client";

import {
  ChevronDownIcon,
  CircleAlertIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import { Collapse } from "@/registry/bases/radix/components/collapse";
import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import { ItemPager } from "@/registry/bases/radix/components/item-pager";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { LocalTime } from "@/registry/bases/radix/components/local-time";
import { ReasonedActionDialog } from "@/registry/bases/radix/components/reasoned-action-dialog";
import {
  actionAvailability,
  actionDialog,
  decidedLabel,
  type Decision,
  defaultActions,
  type ReviewAction,
  type ReviewIssue,
  reviewShortcut,
  shortcutMap,
} from "@/registry/bases/radix/components/review-decision-logic";
import { SectionCard } from "@/registry/bases/radix/components/section-card";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

export type {
  Decision,
  ReviewAction,
  ReviewIssue,
} from "@/registry/bases/radix/components/review-decision-logic";

export type DecidedRecord<D extends string = Decision> = {
  decision: D;
  by: string;
  at: string;
  note?: string;
};

function IssueList({
  issues,
  onIssueClick,
}: {
  issues: readonly ReviewIssue[];
  onIssueClick?: (id: string) => void;
}) {
  if (issues.length === 0)
    return <p className="text-sm text-muted-foreground">No issues found.</p>;
  return (
    <ul className="divide-y divide-edge overflow-hidden rounded-lg border border-edge bg-surface shadow-[var(--depth-sm)]">
      {issues.map((issue) => {
        const blocking = issue.severity === "blocking";
        const Icon = blocking ? CircleAlertIcon : TriangleAlertIcon;
        const body = (
          <>
            <Icon
              aria-hidden
              className={cn(
                "mt-0.5 size-4 shrink-0",
                blocking ? "text-destructive" : "text-warning",
              )}
            />
            <span className="grid min-w-0 gap-0.5 text-left">
              <span className="text-sm font-medium">
                <span className="sr-only">
                  {blocking ? "Blocking: " : "Warning: "}
                </span>
                {issue.label}
              </span>
              {issue.detail ? (
                <span className="text-xs text-muted-foreground">
                  {issue.detail}
                </span>
              ) : null}
            </span>
          </>
        );
        return (
          <li key={issue.id}>
            {onIssueClick ? (
              <button
                type="button"
                onClick={() => onIssueClick(issue.id)}
                className="flex w-full min-w-0 cursor-pointer items-start gap-2.5 px-3 py-2 transition-colors duration-[var(--dur-base)] ease-[var(--ease-out-strong)] hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
              >
                {body}
              </button>
            ) : (
              <div className="flex min-w-0 items-start gap-2.5 px-3 py-2">
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function ReviewDecisionPanel<D extends string = Decision>({
  title = "Review",
  status,
  issues,
  onIssueClick,
  actions,
  requireReason = ["reject", "requestChanges"],
  onDecide,
  decided,
  nav,
  shortcuts,
  itemLabel = "item",
  moreLabel = "More actions",
  className,
}: {
  title?: string;
  status: ReactNode;
  issues: readonly ReviewIssue[];
  onIssueClick?: (id: string) => void;
  /** The decisions to offer. Default: Approve, Request changes, Reject. */
  actions?: readonly ReviewAction<D>[];
  /** Default actions only: decisions that must carry a reason. */
  requireReason?: readonly Decision[];
  /** Rejecting keeps the panel open with the message. `reason` is "" when none was asked. */
  onDecide(decision: D, reason: string): void | Promise<void>;
  /** Set once a decision was recorded: the panel becomes read-only. */
  decided?: DecidedRecord<D>;
  nav?: { index: number; total: number; onPrev(): void; onNext(): void };
  /** Listen for J / K and each action's key while focus is outside text fields. */
  shortcuts?: boolean;
  itemLabel?: string;
  /** Label of the toggle for actions with `group: "more"`. */
  moreLabel?: string;
  className?: string;
}) {
  const list = (actions ??
    defaultActions(requireReason)) as readonly ReviewAction<D>[];
  const [pending, setPending] = useState<D | null>(null);
  const busy = pending !== null;
  const [failure, setFailure] = useState<string | null>(null);
  // The dialog keeps its action while it closes, so the title does not blank out.
  const [asked, setAsked] = useState<ReviewAction<D> | null>(null);
  const [asking, setAsking] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const reasonId = useId();
  const moreId = useId();
  const avail = actionAvailability({
    actions: list,
    issues,
    decided: Boolean(decided),
    busy,
  });

  // State lags a render behind a fast second keypress; the ref does not.
  const inFlight = useRef(false);
  const decide = async (decision: D, reason = "") => {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(decision);
    setFailure(null);
    try {
      await onDecide(decision, reason);
    } catch (error) {
      setFailure(
        error instanceof Error ? error.message : "Could not save the decision.",
      );
    } finally {
      inFlight.current = false;
      setPending(null);
    }
  };

  const choose = (id: D) => {
    const action = list.find((a) => a.id === id);
    if (!action || !avail[id].enabled) return;
    if (actionDialog(action)) {
      setAsked(action);
      setAsking(true);
    } else void decide(id);
  };

  // Latest handlers for the window listener without re-subscribing every render.
  const latest = useRef({ choose, nav, asking });
  useEffect(() => {
    latest.current = { choose, nav, asking };
  });
  const keys = shortcutMap(list);
  const keysSig = JSON.stringify(keys);
  useEffect(() => {
    if (!shortcuts) return;
    const map = JSON.parse(keysSig) as Record<string, string>;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target instanceof HTMLElement ? event.target : null;
      const key = reviewShortcut(
        {
          key: event.key,
          metaKey: event.metaKey,
          ctrlKey: event.ctrlKey,
          altKey: event.altKey,
          targetTag: target?.tagName,
          isContentEditable: target?.isContentEditable,
          repeat: event.repeat,
        },
        map,
      );
      if (!key) return;
      const { choose: pick, nav: n, asking: open } = latest.current;
      // A dialog is open: its own controls own the keyboard.
      if (open || target?.closest("[role=dialog],[role=alertdialog]")) return;
      if (key === "prev") n?.onPrev();
      else if (key === "next") n?.onNext();
      else pick(key as D);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcuts, keysSig]);

  const button = (action: ReviewAction<D>, i: number) => (
    <LoadingButton
      key={action.id}
      variant={action.variant ?? (i === 0 ? "default" : "outline")}
      loading={pending === action.id}
      disabled={!avail[action.id].enabled}
      aria-describedby={
        !decided && note && avail[action.id].reason === note
          ? reasonId
          : undefined
      }
      kbd={shortcuts ? action.shortcut?.toUpperCase() : undefined}
      onClick={() => choose(action.id)}
      className={cn("w-full", i === 0 && "@[22rem]/decide:col-span-2")}
    >
      {action.label}
    </LoadingButton>
  );
  const primary = list.filter((a) => a.group !== "more");
  const more = list.filter((a) => a.group === "more");
  const note = primary
    .map((a) => avail[a.id].reason)
    .find((r) => r && r !== "Already decided.");

  const dialogProps = {
    open: asking,
    onOpenChange: setAsking,
    title: asked?.confirm?.title ?? (asked ? `${asked.label}?` : ""),
    confirmLabel: asked?.confirm?.confirmLabel ?? asked?.label ?? "Confirm",
    destructive: asked?.variant === "destructive",
  };
  const reasonSpec =
    asked && typeof asked.requiresReason === "object"
      ? asked.requiresReason
      : undefined;

  return (
    <>
      <SectionCard
        data-slot="review-decision-panel"
        className={className}
        title={title}
        actions={
          nav ? (
            <ItemPager
              index={nav.index}
              total={nav.total}
              onPrev={nav.onPrev}
              onNext={nav.onNext}
              label={itemLabel}
            />
          ) : undefined
        }
        bodyClassName="grid gap-3 p-4"
        footer={
          // Two columns only when the panel itself has room: in a narrow rail
          // (the Review pane's 18rem) a label like "Request changes…" plus its
          // key hint does not fit half the width, so the buttons stack.
          <div className="@container/decide grid gap-2">
            <div className="grid gap-2 @[22rem]/decide:grid-cols-2">
              {primary.map(button)}
            </div>
            {more.length > 0 ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-expanded={moreOpen}
                  aria-controls={moreId}
                  onClick={() => setMoreOpen((o) => !o)}
                  className="justify-between"
                >
                  {moreLabel}
                  <ChevronDownIcon
                    aria-hidden
                    className={cn(
                      "size-4 transition-transform duration-[var(--dur-base)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
                      moreOpen && "rotate-180",
                    )}
                  />
                </Button>
                <Collapse open={moreOpen} id={moreId}>
                  <div className="grid gap-2 @[22rem]/decide:grid-cols-2">
                    {more.map((a, i) => button(a, i + 1))}
                  </div>
                </Collapse>
              </>
            ) : null}
            {note && !decided ? (
              <p id={reasonId} className="text-xs text-muted-foreground">
                {note}
              </p>
            ) : null}
          </div>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          {status}
          {issues.length > 0 ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              {issues.length} {issues.length === 1 ? "issue" : "issues"}
            </span>
          ) : null}
        </div>
        <IssueList issues={issues} onIssueClick={onIssueClick} />
        {failure ? (
          <Callout tone="error" title="Decision not saved">
            {failure}
          </Callout>
        ) : null}
        {decided ? (
          <p
            className="text-xs text-muted-foreground"
            data-slot="last-decision"
          >
            <span className="font-medium text-foreground">
              {decidedLabel(list, decided.decision)}
            </span>{" "}
            by {decided.by} <LocalTime value={decided.at} format="datetime" />
            {decided.note ? ` · "${decided.note}"` : ""}
          </p>
        ) : null}
      </SectionCard>
      {asked && actionDialog(asked) === "confirm" ? (
        <ConfirmDialog
          {...dialogProps}
          description={asked.confirm?.description}
          onConfirm={async () => {
            await onDecide(asked.id, "");
          }}
        />
      ) : (
        <ReasonedActionDialog
          {...dialogProps}
          description={
            asked?.confirm?.description ??
            "The reason is saved with the decision and shown in the audit log."
          }
          reason={{
            required: true,
            minLength: reasonSpec?.minLength,
            placeholder: reasonSpec?.placeholder ?? "Why this decision?",
            presets: reasonSpec?.presets,
            presetsLabel: reasonSpec?.presetsLabel,
          }}
          onConfirm={async ({ reason }) => {
            if (asked) await onDecide(asked.id, reason);
          }}
        />
      )}
    </>
  );
}
