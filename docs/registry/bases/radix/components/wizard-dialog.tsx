"use client";

import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { Callout } from "@/registry/bases/radix/components/callout";
import {
  DiscardGuard,
  type FormOverlayProps,
  overlayOutcome,
  useFormOverlay,
} from "@/registry/bases/radix/components/form-overlay";
import { LoadingButton } from "@/registry/bases/radix/components/loading-button";
import { showsOutcome } from "@/registry/bases/radix/components/outcome-flow-logic";
import { OutcomeStage } from "@/registry/bases/radix/components/outcome-panel";
import { StepRail } from "@/registry/bases/radix/components/step-rail";
import { deriveStepStates } from "@/registry/bases/radix/components/step-rail-logic";
import {
  advanceFurthest,
  firstInvalidStep,
} from "@/registry/bases/radix/components/wizard-logic";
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

export type WizardStep = {
  id: string;
  title: string;
  description?: ReactNode;
  content: ReactNode;
  /** Return an error message to block leaving this step, or null/undefined when valid. May be async. */
  validate?(): string | null | undefined | Promise<string | null | undefined>;
};

export type WizardDialogProps = {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  steps: readonly WizardStep[];
  /** Runs after the last step validates. Reject to stay open with the message. */
  onFinish(): FormOverlayProps["onSubmit"] extends () => infer R ? R : never;
  finishLabel?: string;
  nextLabel?: string;
  backLabel?: string;
  cancelLabel?: string;
  /** Ask before closing when true (default: once the user has left the first step). */
  dirty?: boolean;
  /** Result screen after the last step; same behaviour as FormDialog's `success`. */
  success?: FormOverlayProps["success"];
  successTitle?: FormOverlayProps["successTitle"];
  successDescription?: FormOverlayProps["successDescription"];
  errorTitle?: string;
  retryLabel?: string;
  onSuccessClose?(): void;
  className?: string;
};

export function WizardDialog({
  open,
  onOpenChange,
  title,
  steps,
  onFinish,
  finishLabel = "Create",
  nextLabel = "Next",
  backLabel = "Back",
  cancelLabel = "Cancel",
  dirty,
  success,
  successTitle,
  successDescription,
  errorTitle,
  retryLabel,
  onSuccessClose,
  className,
}: WizardDialogProps) {
  const [index, setIndex] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const frame = useRef(0);
  const step = steps[index];
  const last = index === steps.length - 1;
  const o = useFormOverlay({
    open,
    onOpenChange,
    dirty: dirty ?? index > 0,
    onSuccessClose,
  });

  useEffect(() => {
    if (open) {
      setIndex(0);
      setFurthest(0);
    }
  }, [open]);

  // Never leave a focus callback pending after unmount.
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const goTo = (i: number) => {
    o.clearFailure();
    setIndex(i);
    // Move focus with the content so keyboard and screen-reader users follow.
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => headingRef.current?.focus());
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!step) return;
    let current = false;
    const valid = await o.run(async (isCurrent) => {
      setFinishing(false);
      if (last) {
        const bad = await firstInvalidStep(steps);
        if (bad) {
          if (bad.index !== index) goTo(bad.index);
          throw new Error(bad.problem);
        }
        current = isCurrent();
        return;
      }
      const problem = await step.validate?.();
      if (problem) throw new Error(problem);
      setFurthest((f) => advanceFurthest(f, index, steps.length));
      goTo(index + 1);
    });
    if (!valid || !last || !current) return;
    setFinishing(true);
    await o.run(async () => {
      o.setResult(await onFinish());
      if (success === false) onOpenChange(false);
    }, success !== false);
  };
  const { busy, message: error } = o;

  if (!step) return null;
  const states = deriveStepStates(steps.length, index, furthest);
  const railSteps = steps.map((s, i) => ({
    id: s.id,
    label: s.title,
    state: states[i] ?? "todo",
  }));
  const idOf = (id: string) => steps.findIndex((s) => s.id === id);
  return (
    <>
      <Dialog open={open} onOpenChange={o.requestOpenChange}>
        <DialogContent
          data-slot="wizard-dialog"
          aria-busy={busy || undefined}
          className={cn("sm:max-w-xl", className)}
        >
          <OutcomeStage
            view={showsOutcome(o.phase) ? "outcome" : "form"}
            outcome={overlayOutcome(o, {
              success,
              successTitle,
              successDescription,
              submitLabel: finishLabel,
              errorTitle,
              retryLabel,
            })}
          >
            <form
              noValidate
              onSubmit={(event) => void submit(event)}
              className="grid min-w-0 gap-4"
            >
              <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription className="sr-only">
                  Step {index + 1} of {steps.length}: {step.title}
                </DialogDescription>
              </DialogHeader>
              <StepRail
                steps={railSteps}
                current={step.id}
                onSelect={busy ? undefined : (id) => goTo(idOf(id))}
              />
              <div className="grid min-w-0 gap-1">
                <h3
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-base font-semibold outline-none"
                >
                  {step.title}
                </h3>
                {step.description ? (
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                ) : null}
              </div>
              <fieldset
                disabled={busy}
                className="grid min-w-0 gap-4 border-0 p-0"
              >
                {step.content}
              </fieldset>
              {error ? (
                <Callout
                  tone="error"
                  title={finishing ? "Couldn't finish" : "Fix this to continue"}
                >
                  {error}
                </Callout>
              ) : null}
              <DialogFooter className="sm:justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy || index === 0}
                  onClick={() => goTo(index - 1)}
                >
                  {backLabel}
                </Button>
                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={() => o.requestOpenChange(false)}
                  >
                    {cancelLabel}
                  </Button>
                  <LoadingButton type="submit" loading={busy}>
                    {last ? finishLabel : nextLabel}
                  </LoadingButton>
                </div>
              </DialogFooter>
            </form>
          </OutcomeStage>
        </DialogContent>
      </Dialog>
      <DiscardGuard {...o.guard} />
    </>
  );
}
