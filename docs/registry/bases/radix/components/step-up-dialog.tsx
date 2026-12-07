"use client";

import { ShieldCheckIcon } from "lucide-react";
import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { OtpField } from "@/registry/bases/radix/components/otp-field";
import { PasswordField } from "@/registry/bases/radix/components/password-field";
import {
  attemptsLabel,
  canSubmit,
  DEFAULT_LABEL,
  initialState,
  lockRemaining,
  reduceResult,
  SECRET_NOUN,
  type SecretKind,
  shouldClearSecret,
  type StepUpResult,
  type StepUpState,
} from "@/registry/bases/radix/components/step-up-dialog-logic";
import { useIsMobile } from "@/registry/bases/radix/hooks/use-mobile";
import { useNow } from "@/registry/bases/radix/hooks/use-now";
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
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/registry/bases/radix/ui/drawer";

export type { StepUpResult } from "@/registry/bases/radix/components/step-up-dialog-logic";

export type StepUpDialogProps = {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  confirmLabel: string;
  /** The confirm button's label while the action runs. */
  pendingLabel?: ReactNode;
  destructive?: boolean;
  secret: {
    kind: SecretKind;
    label?: string;
    /** Digits in a PIN (default 4) or code (default 6). */
    length?: number;
  };
  /** What will change, such as before and after rows. */
  preview?: ReactNode;
  warnings?: readonly ReactNode[];
  /** Checks the secret and runs the action. */
  onVerify(secret: string): Promise<StepUpResult>;
  /** Total attempts, so "2 attempts left" shows after a wrong secret. */
  maxAttempts?: number;
  /** Locks the dialog until this time. */
  lockedUntil?: Date | null;
  onLocked?(): void;
  /** Submit as soon as the last code digit is typed. */
  autoSubmit?: boolean;
};

export function StepUpDialog(props: StepUpDialogProps) {
  const { open, onOpenChange, title, description, icon } = props;
  const mobile = useIsMobile();
  const [pending, setPending] = useState(false);
  const guarded = (next: boolean) => {
    if (!next && pending) return;
    onOpenChange(next);
  };
  const body = (
    <StepUpBody
      {...props}
      mobile={mobile}
      onPendingChange={setPending}
      onClose={() => onOpenChange(false)}
    />
  );
  const iconEl = (
    <span
      aria-hidden="true"
      className="mx-auto grid size-9 place-items-center rounded-full bg-muted text-muted-foreground sm:mx-0 [&_svg]:size-4"
    >
      {icon ?? <ShieldCheckIcon />}
    </span>
  );

  if (mobile) {
    return (
      <Drawer open={open} onOpenChange={guarded} dismissible={!pending}>
        <DrawerContent
          data-slot="step-up-dialog"
          className="flex flex-col rounded-t-xl border-t border-edge bg-popover pb-[env(safe-area-inset-bottom)]"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <DrawerHeader className="gap-1 p-4 pb-2 text-left">
            {iconEl}
            <DrawerTitle className="text-base font-semibold">
              {title}
            </DrawerTitle>
            {description ? (
              <DrawerDescription className="text-sm text-muted-foreground">
                {description}
              </DrawerDescription>
            ) : null}
          </DrawerHeader>
          {body}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={guarded}>
      <DialogContent
        data-slot="step-up-dialog"
        className="sm:max-w-md"
        showCloseButton={!pending}
        onOpenAutoFocus={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => pending && e.preventDefault()}
        onInteractOutside={(e) => pending && e.preventDefault()}
      >
        <DialogHeader>
          {iconEl}
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  );
}

function StepUpBody({
  confirmLabel,
  pendingLabel,
  destructive,
  secret: spec,
  preview,
  warnings,
  onVerify,
  maxAttempts,
  lockedUntil,
  onLocked,
  autoSubmit,
  mobile,
  onPendingChange,
  onClose,
}: StepUpDialogProps & {
  mobile: boolean;
  onPendingChange(pending: boolean): void;
  onClose(): void;
}) {
  const { kind } = spec;
  const length = spec.length ?? (kind === "pin" ? 4 : 6);
  const label = spec.label ?? DEFAULT_LABEL[kind];
  const fieldId = useId();
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<StepUpState>(() =>
    initialState(maxAttempts),
  );
  const until = lockedUntil ?? state.until;
  const now = useNow(1000);
  const remaining = until ? lockRemaining(until, now) : null;
  const locked = until ? remaining !== null : state.locked;

  const onLockedRef = useRef(onLocked);
  useEffect(() => {
    onLockedRef.current = onLocked;
  });
  useEffect(() => {
    if (locked) onLockedRef.current?.();
  }, [locked]);

  const focusField = () => focusLater(fieldId);
  useEffect(() => {
    const frame = focusLater(fieldId);
    return () => cancelAnimationFrame(frame);
  }, [fieldId]);

  const ready = canSubmit({ secret: value, kind, length, pending, locked });

  const submit = async (secret = value) => {
    if (!canSubmit({ secret, kind, length, pending, locked })) return;
    setPending(true);
    onPendingChange(true);
    let result: StepUpResult;
    try {
      result = await onVerify(secret);
    } catch {
      result = {
        ok: false,
        reason: "error",
        message: "Something went wrong. Try again.",
      };
    }
    setPending(false);
    onPendingChange(false);
    if (shouldClearSecret(result)) setValue("");
    setState((s) => reduceResult(s, result, SECRET_NOUN[kind]));
    if (result.ok) onClose();
    else if (!(result.reason === "locked")) focusField();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submit();
  };

  const attempts = attemptsLabel(state.attemptsLeft);
  const shared = {
    id: fieldId,
    label,
    value,
    disabled: pending || locked,
    error: state.fieldError,
  };

  return (
    <form
      onSubmit={onSubmit}
      className="grid min-h-0 gap-4 data-[mobile]:overflow-y-auto data-[mobile]:px-4"
      data-mobile={mobile || undefined}
    >
      {preview ? <div data-slot="step-up-preview">{preview}</div> : null}
      {warnings?.length
        ? warnings.map((w, i) => (
            <Callout key={i} tone="warning" compact>
              {w}
            </Callout>
          ))
        : null}
      {kind === "otp" ? (
        <OtpField
          {...shared}
          length={length}
          onChange={setValue}
          onComplete={(code) => {
            if (autoSubmit) void submit(code);
          }}
        />
      ) : (
        <PasswordField
          {...shared}
          onChange={(next) =>
            setValue(
              kind === "pin" ? next.replace(/\D/g, "").slice(0, length) : next,
            )
          }
          inputMode={kind === "pin" ? "numeric" : undefined}
          maxLength={kind === "pin" ? length : undefined}
          autoComplete="current-password"
        />
      )}
      <div
        role="alert"
        className="-mt-2 text-xs text-muted-foreground empty:hidden"
      >
        {state.fieldError ? (
          <span className="sr-only">{state.fieldError}. </span>
        ) : null}
        {attempts}
      </div>
      <div role="status" className="-mt-2 text-sm text-foreground empty:hidden">
        {locked
          ? remaining
            ? `Too many attempts. Try again in ${remaining}.`
            : "Too many attempts. Try again later."
          : null}
      </div>
      {state.banner ? (
        <Callout tone="error" compact>
          {state.banner}
        </Callout>
      ) : null}
      <FooterSlot mobile={mobile}>
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          className="h-11 sm:h-9"
          onClick={onClose}
        >
          Cancel
        </Button>
        <LoadingButton
          type="submit"
          variant={destructive ? "danger" : "default"}
          loading={pending}
          loadingText={pendingLabel}
          disabled={!ready && !pending}
          className="h-11 sm:h-9"
        >
          {confirmLabel}
        </LoadingButton>
      </FooterSlot>
    </form>
  );
}

function focusLater(id: string) {
  return requestAnimationFrame(() => document.getElementById(id)?.focus());
}

function FooterSlot({
  mobile,
  children,
}: {
  mobile: boolean;
  children: ReactNode;
}) {
  return mobile ? (
    <DrawerFooter className="-mx-4 gap-2 border-t border-edge bg-popover p-4">
      {children}
    </DrawerFooter>
  ) : (
    <DialogFooter>{children}</DialogFooter>
  );
}
