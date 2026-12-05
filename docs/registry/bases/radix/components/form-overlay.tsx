"use client";

import {
  type FormEvent,
  type KeyboardEvent,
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
import { Callout } from "@/registry/bases/radix/components/callout";
import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import {
  closeAction,
  isSecondaryDisabled,
  isSubmitShortcut,
  pickMessage,
  resolveDetails,
  startBlocked,
} from "@/registry/bases/radix/components/form-overlay-logic";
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
import { useOutcomeFlow } from "@/registry/bases/radix/components/use-outcome-flow";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/bases/radix/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/registry/bases/radix/ui/sheet";

/** Success screen copy; `details` may be built from what the submit returned. */
export type FormSuccess<R = OutcomeResult> = Omit<
  OutcomeCopy,
  "details" | "message"
> & {
  /** Say what happened, e.g. "Invitation sent to x@y.com"; without it the screen says "<button> completed.". */
  message?: ReactNode | ((result: R) => ReactNode);
  details?: ReactNode | ((result: R) => ReactNode);
};

/** A second submit button that ends in its own outcome (e.g. Save draft next to Publish). */
export type FormSecondaryAction<R = OutcomeResult> = {
  label: string;
  /** Blocks only this button. The primary's `submitDisabled` does not apply to it. */
  disabled?: boolean;
  onSubmit(): R | Promise<R>;
};

export type FormOverlayProps<R = OutcomeResult> = OutcomeOverrides & {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  description?: ReactNode;
  /** The fields. Compose with TextField, SelectField, ... */
  children: ReactNode;
  /** Runs on submit. Throw (reject) to keep the overlay open and show the message. */
  onSubmit(): R | Promise<R>;
  /** Second submit button beside the primary one; shares its pending and result screens. */
  secondaryAction?: FormSecondaryAction<R>;
  submitLabel?: string;
  cancelLabel?: string;
  /** Unsaved edits: closing asks before discarding. */
  dirty?: boolean;
  /** Block submit, e.g. while required fields are empty. */
  submitDisabled?: boolean;
  /** Why submit is blocked, shown above the buttons: a sentence or a list of blockers that link to their field. */
  submitDisabledReason?: Reason;
  /** Title of the error notice. */
  errorTitle?: string;
  /** External error (e.g. mutation.error?.message). A rejected onSubmit also shows here. */
  error?: string | null;
  /** External pending flag, combined with the internal one. */
  loading?: boolean;
  /** Result screens are shown by default; pass copy to word them, or `false` to close at once and show failure inline. */
  success?: FormSuccess<R> | false;
  /** Label of the failure screen's way back to the form. Default "Try again". */
  retryLabel?: string;
  /** Runs when the success screen is dismissed (Done, Esc, or click outside). */
  onSuccessClose?(): void;
  className?: string;
};

type OverlayOptions = Pick<
  FormOverlayProps,
  "open" | "onOpenChange" | "dirty" | "error" | "loading" | "onSuccessClose"
> & {
  /** `success.closeReason`: while set, the success screen can't be closed. */
  successCloseReason?: Reason | null;
};

export function useFormOverlay({
  open,
  onOpenChange,
  dirty,
  error,
  loading,
  onSuccessClose,
  successCloseReason,
}: OverlayOptions) {
  const flow = useOutcomeFlow();
  const [result, setResult] = useState<OutcomeResult>();
  const [askDiscard, setAskDiscard] = useState(false);
  const { phase, message } = flow.state;
  const { reset } = flow;

  useEffect(() => {
    if (open) {
      reset();
      setAskDiscard(false);
    }
  }, [open, reset]);

  const requestOpenChange = (next: boolean) => {
    if (next) return onOpenChange(true);
    if (phase === "success") {
      if (successCloseReason) return;
      onSuccessClose?.();
      return onOpenChange(false);
    }
    const action = closeAction({
      inFlight: phase === "pending",
      loading,
      // After a failure the user already chose what to do with their input.
      dirty: dirty && phase === "idle",
    });
    if (action === "confirm") setAskDiscard(true);
    else if (action === "close") onOpenChange(false);
  };

  return {
    phase,
    busy: phase === "pending" || !!loading,
    /** Inline notice: a failure that has no result screen, or the external error. */
    message: pickMessage(phase === "idle" ? message : null, error),
    /** Message of the failure screen. */
    failure: phase === "failure" ? message : null,
    /** Dismiss a failure and return to the form. */
    backToForm: flow.dismiss,
    clearFailure: flow.dismiss,
    requestOpenChange,
    /** What the last successful task returned (feeds the success screen). */
    result,
    setResult,
    /** Runs `task` once at a time; `outcome` routes the result to the result screens. */
    run: flow.run,
    guard: {
      open: askDiscard,
      onOpenChange: setAskDiscard,
      onDiscard: () => onOpenChange(false),
    },
  };
}

type Overlay = ReturnType<typeof useFormOverlay>;

export function DiscardGuard(props: {
  open: boolean;
  onOpenChange(open: boolean): void;
  onDiscard(): void;
}) {
  return (
    <ConfirmDialog
      open={props.open}
      onOpenChange={props.onOpenChange}
      destructive
      title="Discard unsaved changes?"
      description="Your edits will be lost if you close this now."
      confirmLabel="Discard changes"
      cancelLabel="Keep editing"
      // Local state only: discarding unsaved edits has no result to report.
      success={false}
      closeOnConfirm={false}
      onConfirm={() => {
        props.onOpenChange(false);
        props.onDiscard();
      }}
    />
  );
}

const PARTS = {
  dialog: {
    Header: DialogHeader,
    Title: DialogTitle,
    Description: DialogDescription,
    Footer: DialogFooter,
    form: "grid min-w-0 gap-4",
    header: undefined,
    fieldset: "grid min-w-0 gap-4 border-0 p-0",
    footer: undefined,
    note: "text-xs text-muted-foreground",
  },
  sheet: {
    Header: SheetHeader,
    Title: SheetTitle,
    Description: SheetDescription,
    Footer: SheetFooter,
    form: "flex min-h-0 flex-1 flex-col",
    header: "border-b border-edge pr-12",
    fieldset:
      "grid min-h-0 min-w-0 flex-1 content-start gap-4 overflow-y-auto border-0 p-4",
    footer: "flex-col-reverse border-t border-edge sm:flex-row sm:justify-end",
    note: "px-4 text-xs text-muted-foreground",
  },
} as const;

export function overlayOutcome<R = OutcomeResult>(
  o: Overlay,
  props: Pick<
    FormOverlayProps<R>,
    | "success"
    | "errorTitle"
    | "retryLabel"
    | "submitLabel"
    | "successTitle"
    | "successDescription"
  >,
): ReactNode {
  const { message, details, ...rest } = props.success || {};
  const copy = props.success
    ? {
        ...rest,
        ...(message === undefined
          ? {}
          : { message: resolveDetails(message, o.result as R) }),
        details: resolveDetails(details, o.result as R),
      }
    : props.success;
  const s = resolveSuccess(copy as OutcomeCopy | false | undefined, {
    label: props.submitLabel ?? "Save",
    result: o.result,
    successTitle: props.successTitle,
    successDescription: props.successDescription,
  });
  if (o.phase === "success" && s) {
    return (
      <OutcomePanel
        tone="success"
        title={s.title}
        message={s.message}
        details={s.details}
        primary={{
          label: s.doneLabel ?? "Done",
          reason: s.closeReason,
          onClick: () => o.requestOpenChange(false),
        }}
        secondary={s.secondary}
      />
    );
  }
  if (o.phase === "failure") {
    return (
      <OutcomePanel
        tone="error"
        title={props.errorTitle ?? "Couldn't save"}
        message={o.failure}
        primary={{
          label: props.retryLabel ?? "Try again",
          onClick: o.backToForm,
        }}
        secondary={{
          label: "Close",
          onClick: () => o.requestOpenChange(false),
        }}
      />
    );
  }
  return null;
}

function OverlayForm<R>(props: {
  variant: keyof typeof PARTS;
  overlay: Overlay;
  form: FormOverlayProps<R>;
}) {
  const { variant, overlay: o, form } = props;
  const p = PARTS[variant];
  const sheet = variant === "sheet";
  const [started, setStarted] = useState<"primary" | "secondary">("primary");
  const reasonId = useId();
  // A blocked submit always says why; the fallback only covers a caller that forgot.
  const blockers = form.submitDisabled
    ? toBlockers(form.submitDisabledReason ?? "Fill in the required fields.")
    : [];
  const reason = blockers.length > 0 ? reasonText(blockers) : undefined;
  const error = o.message ? (
    <Callout tone="error" title={form.errorTitle ?? "Couldn't save"}>
      {o.message}
    </Callout>
  ) : null;

  const start = (
    task: () => R | Promise<R>,
    which: "primary" | "secondary",
  ) => {
    // Only the primary action is gated; "Save draft" stays available.
    // Ctrl/Cmd+Enter calls requestSubmit(), which ignores a disabled submit button.
    if (startBlocked(which, form.submitDisabled)) return;
    const panel = form.success !== false;
    setStarted(which);
    void o.run(async (isCurrent) => {
      o.setResult((await task()) as OutcomeResult);
      if (!panel && isCurrent()) form.onOpenChange(false);
    }, panel);
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    start(form.onSubmit, "primary");
  };
  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (!isSubmitShortcut(event)) return;
    event.preventDefault();
    event.currentTarget.requestSubmit();
  };

  return (
    <OutcomeStage
      fill={sheet}
      view={showsOutcome(o.phase) ? "outcome" : "form"}
      outcome={overlayOutcome(o, form)}
    >
      <form
        noValidate
        onSubmit={submit}
        onKeyDown={onKeyDown}
        className={p.form}
      >
        <p.Header className={p.header}>
          <p.Title>{form.title}</p.Title>
          {form.description ? (
            <p.Description>{form.description}</p.Description>
          ) : null}
        </p.Header>
        <fieldset disabled={o.busy} className={p.fieldset}>
          {form.children}
          {sheet ? error : null}
        </fieldset>
        {sheet ? null : error}
        {reason ? (
          <div id={reasonId} className={p.note}>
            {blockers.some((b) => b.focusId || b.onGo) ? (
              <BlockerList blockers={blockers} />
            ) : (
              reason
            )}
          </div>
        ) : null}
        <p.Footer className={p.footer}>
          <Button
            type="button"
            variant="outline"
            disabled={o.busy}
            onClick={() => o.requestOpenChange(false)}
          >
            {form.cancelLabel ?? "Cancel"}
          </Button>
          {form.secondaryAction ? (
            <LoadingButton
              type="button"
              variant="outline"
              loading={o.busy && started === "secondary"}
              disabled={isSecondaryDisabled(form.secondaryAction, o.busy)}
              aria-describedby={reason ? reasonId : undefined}
              onClick={() =>
                start(form.secondaryAction?.onSubmit as () => R, "secondary")
              }
            >
              {form.secondaryAction.label}
            </LoadingButton>
          ) : null}
          <LoadingButton
            type="submit"
            loading={o.busy && started === "primary"}
            reason={blockers.length > 0 ? blockers : undefined}
            aria-describedby={reason ? reasonId : undefined}
          >
            {form.submitLabel ?? "Save"}
          </LoadingButton>
        </p.Footer>
      </form>
    </OutcomeStage>
  );
}

export function FormDialog<R = OutcomeResult>(props: FormOverlayProps<R>) {
  const o = useFormOverlay({
    ...props,
    successCloseReason: props.success ? props.success.closeReason : null,
  });
  return (
    <>
      <Dialog open={props.open} onOpenChange={o.requestOpenChange}>
        <DialogContent
          data-slot="form-dialog"
          aria-busy={o.busy || undefined}
          className={props.className}
        >
          <OverlayForm variant="dialog" overlay={o} form={props} />
        </DialogContent>
      </Dialog>
      <DiscardGuard {...o.guard} />
    </>
  );
}

export function FormSheet<R = OutcomeResult>(props: FormOverlayProps<R>) {
  const o = useFormOverlay({
    ...props,
    successCloseReason: props.success ? props.success.closeReason : null,
  });
  return (
    <>
      <Sheet open={props.open} onOpenChange={o.requestOpenChange}>
        <SheetContent
          side="right"
          data-slot="form-sheet"
          aria-busy={o.busy || undefined}
          className={cn("gap-0 p-0 sm:max-w-md", props.className)}
        >
          <OverlayForm variant="sheet" overlay={o} form={props} />
        </SheetContent>
      </Sheet>
      <DiscardGuard {...o.guard} />
    </>
  );
}
