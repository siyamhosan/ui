"use client";

import {
  AlertTriangleIcon,
  CheckIcon,
  CircleAlertIcon,
  InfoIcon,
} from "lucide-react";
import {
  cloneElement,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from "react";

import { BlockerList } from "@/registry/bases/radix/components/blocker-list";
import {
  type Reason,
  reasonText,
  toBlockers,
} from "@/registry/bases/radix/components/blocker-logic";
import { CopyShellButton } from "@/registry/bases/radix/components/field-shell";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import {
  type OutcomeOverrides,
  type OutcomeResult,
  resolveSuccess,
  showsOutcome,
} from "@/registry/bases/radix/components/outcome-flow-logic";
import {
  type OutcomeCopy,
  OutcomePanel,
  OutcomeStage,
} from "@/registry/bases/radix/components/outcome-panel";
import {
  type ReasonPreset,
  ReasonPresets,
} from "@/registry/bases/radix/components/reason-presets";
import { useOutcomeFlow } from "@/registry/bases/radix/components/use-outcome-flow";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/registry/bases/radix/ui/alert-dialog";
import { Input } from "@/registry/bases/radix/ui/input";
import { Label } from "@/registry/bases/radix/ui/label";
import { Textarea } from "@/registry/bases/radix/ui/textarea";

export type ConfirmImpact = {
  label: ReactNode;
  /** Quiet second line or trailing detail, e.g. "3 matches scheduled". */
  detail?: ReactNode;
  icon?: ReactNode;
};

export type ConfirmDialogProps = OutcomeOverrides & {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  /** Destructive styling; focus starts on Cancel. */
  destructive?: boolean;
  /** External pending flag (e.g. mutation.isPending). Combined with the internal one. */
  loading?: boolean;
  /** The confirm button's label while it runs, e.g. "Seating 16,758 teams…". */
  pendingLabel?: ReactNode;
  /** A line shown while it runs: what is happening and roughly how long it takes. */
  pendingNote?: ReactNode;
  /** Only with `success={false}`: close right after onConfirm resolves. Default true. */
  closeOnConfirm?: boolean;
  /** User must type this exact phrase before confirming. */
  confirmPhrase?: string;
  /** Show a reason textarea; value is passed to onConfirm. */
  reason?: {
    label?: string;
    placeholder?: string;
    required?: boolean;
    /** Ready-made reasons shown as chips above the field; each adds one line. */
    presets?: readonly ReasonPreset[];
    /** Heading of the chips. Default "Ready-made reasons". */
    presetsLabel?: string;
  };
  /** Called with the trimmed reason text on every edit (and "" on reset). */
  onReasonChange?(reason: string): void;
  /** Disables Confirm from outside, e.g. while an external rule is unmet. */
  confirmDisabled?: boolean;
  /** Why Confirm is disabled; announced to assistive tech via aria-describedby. */
  confirmDisabledReason?: Reason;
  /** May return a string or `{ title, description }` to word the success screen. */
  onConfirm(reason: string): OutcomeResult | Promise<OutcomeResult>;
  /** Heads-up list of what this will change. Rendered as a compact summary with a count. */
  impact?: readonly ConfirmImpact[];
  /** Heading for the impact list. Default "This will affect". */
  impactTitle?: ReactNode;
  /** Header icon override. */
  icon?: ReactNode;
  /** Extra body content (e.g. list of affected rows). */
  children?: ReactNode;
  /** Result screens are the default; pass `false` to close at once and show a failure inline instead. */
  success?: OutcomeCopy | false;
  /** Title of the failure screen. Default "Couldn't complete this". */
  errorTitle?: string;
  /** Label of the failure screen's retry button. Default "Try again". */
  retryLabel?: string;
  /** Runs when the success screen is dismissed. */
  onSuccessClose?(): void;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive,
  loading,
  pendingLabel,
  pendingNote,
  closeOnConfirm = true,
  confirmPhrase,
  reason,
  impact,
  impactTitle = "This will affect",
  icon,
  onReasonChange,
  confirmDisabled,
  confirmDisabledReason,
  onConfirm,
  children,
  success,
  errorTitle = "Couldn't complete this",
  retryLabel = "Try again",
  onSuccessClose,
  successTitle,
  successDescription,
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState("");
  const [note, setNote] = useState("");
  const flow = useOutcomeFlow();
  const [result, setResult] = useState<OutcomeResult>();
  const { phase, message: failure } = flow.state;
  const resetFlow = flow.reset;
  const phraseId = useId();
  const reasonId = useId();
  const disabledReasonId = useId();
  const busy = phase === "pending" || !!loading;
  const phraseOk = confirmPhrase === undefined || typed === confirmPhrase;
  const reasonOk = !reason?.required || note.trim().length > 0;
  // An empty required reason says so under the disabled Confirm.
  const blockedBy: Reason | undefined =
    confirmDisabled && confirmDisabledReason
      ? confirmDisabledReason
      : !reasonOk && reason
        ? `Add the ${(reason.label ?? "reason").toLowerCase()}${reason.presets?.length ? " or pick a ready-made one" : ""} first.`
        : undefined;

  // Typed phrase and note never survive a close: a reopened dialog must be
  // confirmed again.
  const clearInputs = () => {
    setTyped("");
    setNote("");
    onReasonChange?.("");
  };
  const reset = () => {
    clearInputs();
    resetFlow();
  };

  // Each open starts from the question, never from the last result or the
  // last typed phrase.
  useEffect(() => {
    if (open) reset();
  }, [open]);

  const run = async () => {
    const ok = await flow.run(async () => {
      setResult(await onConfirm(note.trim()));
    }, panel);
    if (ok && !panel && closeOnConfirm) {
      onOpenChange(false);
      reset();
    }
  };

  const copy = resolveSuccess(success, {
    label: confirmLabel,
    result,
    successTitle,
    successDescription,
  });
  const panel = copy !== null;
  const outcome = copy ? (
    phase === "success" ? (
      <OutcomePanel
        tone="success"
        title={copy.title}
        message={copy.message}
        details={copy.details}
        primary={{
          label: copy.doneLabel ?? "Done",
          reason: copy.closeReason,
          onClick: () => {
            if (copy.closeReason) return;
            onSuccessClose?.();
            clearInputs();
            onOpenChange(false);
          },
        }}
        secondary={copy.secondary}
      />
    ) : phase === "failure" ? (
      <OutcomePanel
        tone="error"
        title={errorTitle}
        message={failure}
        primary={{ label: retryLabel, onClick: () => void run() }}
        secondary={{
          label: "Close",
          onClick: () => {
            clearInputs();
            onOpenChange(false);
          },
        }}
      />
    ) : null
  ) : null;

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (busy && !next) return;
        // The success screen holds until its close reason is settled.
        if (!next && phase === "success" && copy?.closeReason) return;
        if (!next) {
          if (phase === "success") {
            onSuccessClose?.();
            clearInputs();
          } else reset();
        }
        onOpenChange(next);
      }}
    >
      <AlertDialogContent data-slot="confirm-dialog">
        <OutcomeStage
          view={showsOutcome(phase) ? "outcome" : "form"}
          outcome={outcome}
        >
          <div className="grid gap-4">
            <AlertDialogHeader className="flex-row items-start gap-3 text-left">
              <span
                data-slot="confirm-icon"
                data-tone={destructive ? "destructive" : "default"}
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-lg border",
                  destructive
                    ? "border-destructive/30 bg-destructive/10 text-destructive"
                    : "border-edge bg-muted/50 text-muted-foreground",
                )}
              >
                {icon ??
                  (destructive ? (
                    <AlertTriangleIcon className="size-5" />
                  ) : (
                    <InfoIcon className="size-5" />
                  ))}
              </span>
              <div className="grid min-w-0 gap-1">
                <AlertDialogTitle>{title}</AlertDialogTitle>
                {description ? (
                  <AlertDialogDescription asChild>
                    <div>{description}</div>
                  </AlertDialogDescription>
                ) : null}
              </div>
            </AlertDialogHeader>
            {impact?.length ? (
              <div
                data-slot="confirm-impact"
                className="overflow-hidden rounded-lg border border-edge bg-muted/30"
              >
                <div className="flex items-center justify-between border-b border-edge px-3 py-1.5 text-[0.6875rem] font-medium tracking-wider text-muted-foreground uppercase">
                  <span>{impactTitle}</span>
                  <span className="rounded-sm bg-surface-sunken px-1.5 tabular-nums">
                    {impact.length}
                  </span>
                </div>
                <ul className="max-h-40 divide-y divide-edge/70 overflow-y-auto">
                  {impact.map((row, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2.5 px-3 py-2 text-sm"
                    >
                      {row.icon ? (
                        <span className="text-muted-foreground [&_svg:not([class*='size-'])]:size-4">
                          {row.icon}
                        </span>
                      ) : (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 shrink-0 rounded-full",
                            destructive ? "bg-destructive" : "bg-glow",
                          )}
                        />
                      )}
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {row.label}
                      </span>
                      {row.detail ? (
                        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                          {row.detail}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {children}
            {confirmPhrase !== undefined ? (
              <div data-slot="confirm-phrase" className="grid gap-2">
                <Label htmlFor={phraseId} className="font-normal">
                  Type this phrase to confirm
                </Label>
                <div className="flex items-center justify-between gap-2 rounded-md border border-dashed border-edge bg-muted/40 px-3 py-1.5">
                  <code
                    aria-hidden="true"
                    className="min-w-0 truncate font-mono text-sm font-medium"
                  >
                    {[...confirmPhrase].map((ch, i) => (
                      <span
                        key={i}
                        className={cn(
                          "transition-colors duration-100",
                          i < typed.length
                            ? typed[i] === ch
                              ? "text-success"
                              : "text-destructive"
                            : "text-foreground/70",
                        )}
                      >
                        {ch}
                      </span>
                    ))}
                  </code>
                  <CopyShellButton text={confirmPhrase} />
                </div>
                <div className="relative">
                  <Input
                    id={phraseId}
                    value={typed}
                    autoComplete="off"
                    spellCheck={false}
                    disabled={busy}
                    aria-label={`Type ${confirmPhrase} to confirm`}
                    placeholder={confirmPhrase}
                    className="pr-9 font-mono"
                    onChange={(event) => setTyped(event.target.value)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        phraseOk &&
                        reasonOk &&
                        !busy
                      ) {
                        event.preventDefault();
                        void run();
                      }
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2"
                  >
                    {phraseOk ? (
                      <CheckIcon className="size-4 animate-in text-success duration-150 zoom-in-50" />
                    ) : null}
                  </span>
                </div>
              </div>
            ) : null}
            {reason?.presets?.length ? (
              <ReasonPresets
                presets={reason.presets}
                label={reason.presetsLabel}
                value={note}
                disabled={busy}
                onChange={(next) => {
                  setNote(next);
                  onReasonChange?.(next);
                }}
              />
            ) : null}
            {reason ? (
              <div className="grid gap-1.5">
                <Label htmlFor={reasonId}>
                  {reason.label ?? "Reason"}
                  {reason.required ? null : (
                    <span className="text-xs font-normal text-muted-foreground">
                      optional
                    </span>
                  )}
                </Label>
                <Textarea
                  id={reasonId}
                  rows={3}
                  value={note}
                  disabled={busy}
                  placeholder={reason.placeholder}
                  onChange={(event) => {
                    setNote(event.target.value);
                    onReasonChange?.(event.target.value);
                  }}
                />
              </div>
            ) : null}
            {busy && pendingNote ? (
              <output
                data-slot="confirm-pending"
                className="block rounded-md border border-edge bg-muted/40 px-3 py-2 text-sm text-muted-foreground"
              >
                {pendingNote}
              </output>
            ) : null}
            {failure && phase === "idle" ? (
              <p
                role="alert"
                data-slot="confirm-failure"
                className="flex animate-in items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive duration-200 fade-in-0 slide-in-from-top-1"
              >
                <CircleAlertIcon className="mt-0.5 size-4 shrink-0" />
                {failure}
              </p>
            ) : null}
            {blockedBy ? (
              <div
                id={disabledReasonId}
                className="text-xs text-muted-foreground"
              >
                {toBlockers(blockedBy).some((b) => b.focusId || b.onGo) ? (
                  <BlockerList blockers={toBlockers(blockedBy)} />
                ) : (
                  reasonText(blockedBy)
                )}
              </div>
            ) : null}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy}>
                {cancelLabel}
              </AlertDialogCancel>
              <LoadingButton
                variant={destructive ? "destructive" : "default"}
                loading={busy}
                loadingText={pendingLabel}
                disabled={!phraseOk || !reasonOk || !!confirmDisabled}
                aria-describedby={blockedBy ? disabledReasonId : undefined}
                onClick={run}
                kbd={confirmPhrase !== undefined && phraseOk ? "↵" : undefined}
              >
                {confirmLabel}
              </LoadingButton>
            </AlertDialogFooter>
          </div>
        </OutcomeStage>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function ConfirmButton({
  children,
  onOpenChange,
  ...props
}: Omit<ConfirmDialogProps, "open" | "onOpenChange" | "children"> & {
  children: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
  /** Told when the dialog opens and closes, so the caller can keep its trigger mounted until the result screen is dismissed. */
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const change = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };
  return (
    <>
      {cloneElement(children, {
        onClick: (event: MouseEvent) => {
          children.props.onClick?.(event);
          change(true);
        },
      })}
      <ConfirmDialog {...props} open={open} onOpenChange={change} />
    </>
  );
}
