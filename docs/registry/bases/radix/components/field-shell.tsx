"use client";

import { CheckIcon, CopyIcon, XIcon } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/registry/bases/radix/lib/utils";

export function prefersReducedMotion() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function animateOnce(
  el: Element | null | undefined,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
) {
  if (!el || prefersReducedMotion() || typeof el.animate !== "function") return;
  el.animate(keyframes, options);
}

export function useShakeOnInvalid(active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef(false);
  useEffect(() => {
    if (active && !prev.current) {
      animateOnce(
        ref.current,
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-3px)" },
          { transform: "translateX(3px)" },
          { transform: "translateX(-2px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 260, easing: "ease-out" },
      );
    }
    prev.current = active;
  }, [active]);
  return ref;
}

export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }, [text]);
  return { copied, copy };
}

export type ValidationState = "idle" | "valid" | "invalid";

export function ShellButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="shell-button"
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-sm text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

export function ClearButton({
  onClick,
  label = "Clear",
}: {
  onClick(): void;
  label?: string;
}) {
  return (
    <ShellButton
      aria-label={label}
      onClick={onClick}
      className="animate-in duration-150 fade-in-0 zoom-in-75"
    >
      <XIcon />
    </ShellButton>
  );
}

export function CopyShellButton({ text }: { text: string }) {
  const { copied, copy } = useCopy(text);
  return (
    <ShellButton
      aria-label={copied ? "Copied" : "Copy"}
      onClick={copy}
      data-copied={copied || undefined}
      className="data-[copied]:text-success"
    >
      {copied ? (
        <CheckIcon className="animate-in duration-150 zoom-in-50" />
      ) : (
        <CopyIcon />
      )}
    </ShellButton>
  );
}

function LoadingBar() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    animateOnce(
      ref.current,
      [{ transform: "translateX(-100%)" }, { transform: "translateX(350%)" }],
      { duration: 1200, iterations: Number.POSITIVE_INFINITY, easing: "ease" },
    );
  }, []);
  return (
    <span
      aria-hidden="true"
      data-slot="shell-loading"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-px overflow-hidden"
    >
      <span
        ref={ref}
        className="block h-full w-1/3 bg-gradient-to-r from-transparent via-glow to-transparent"
      />
    </span>
  );
}

export type ShellProps = {
  /** Text/node rendered in a muted, separated addon at the start (e.g. "https://"). */
  prefix?: ReactNode;
  /** Same at the end (e.g. ".example.com", "ms"). */
  suffix?: ReactNode;
  /** Icon at the very start, inside the input area. */
  leading?: ReactNode;
  /** Trailing inline controls (clear/copy/kbd...) rendered before the suffix. */
  trailing?: ReactNode;
  loading?: boolean;
  state?: ValidationState;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  multiline?: boolean;
  /** Content under the input area, inside the border (counters, progress). */
  footer?: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
};

export function InputShell({
  prefix,
  suffix,
  leading,
  trailing,
  loading,
  state = "idle",
  invalid,
  disabled,
  readOnly,
  multiline,
  footer,
  className,
  children,
}: ShellProps) {
  const shake = useShakeOnInvalid(!!invalid);
  const shown: ValidationState = invalid ? "invalid" : state;
  const addon =
    "flex shrink-0 items-center self-stretch bg-muted/50 px-2.5 text-xs text-muted-foreground select-none";
  return (
    <div
      ref={shake}
      data-slot="input-shell"
      data-state={shown}
      data-loading={loading || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      className={cn(
        "group/shell relative flex w-full min-w-0 flex-col overflow-hidden rounded-md border border-control-border bg-surface shadow-[var(--depth-field)] transition-[color,box-shadow,border-color] dark:bg-surface-sunken",
        "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 hover:border-ring/50",
        "data-[state=invalid]:border-destructive data-[state=invalid]:ring-destructive/20 focus-within:data-[state=invalid]:ring-destructive/30",
        "data-[state=valid]:border-success/60 focus-within:data-[state=valid]:ring-success/25",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        "data-[readonly]:bg-muted/40 data-[readonly]:shadow-none",
        className,
      )}
    >
      <div
        className={cn(
          "flex min-w-0",
          multiline ? "flex-1 items-start" : "h-9 items-center",
        )}
      >
        {prefix ? (
          <span
            data-slot="input-prefix"
            className={cn(addon, "border-r border-input")}
          >
            {prefix}
          </span>
        ) : null}
        {leading ? (
          <span
            data-slot="input-leading"
            className="flex shrink-0 items-center pl-2.5 text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
          >
            {leading}
          </span>
        ) : null}
        {children}
        <span
          data-slot="input-trailing"
          className="flex shrink-0 items-center gap-0.5 self-center pr-1.5 pl-1"
        >
          {trailing}
        </span>
        {suffix ? (
          <span
            data-slot="input-suffix"
            className={cn(addon, "border-l border-input")}
          >
            {suffix}
          </span>
        ) : null}
      </div>
      {footer}
      {loading ? <LoadingBar /> : null}
    </div>
  );
}

export const bareControl =
  "h-full min-w-0 flex-1 bg-transparent px-3 py-1 text-base outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm";

const KBD_TONE = {
  /** Inside a field, on the field's surface. */
  field:
    "pointer-events-none mr-0.5 hidden h-5 items-center rounded-sm border border-edge bg-muted/60 px-1.5 font-sans text-[0.6875rem] leading-none font-medium text-muted-foreground select-none sm:inline-flex",
  /** Inside a button's label: tinted from the button's own ink, so it reads on solid and outline alike. */
  button:
    "ml-1 hidden rounded-sm border border-current/25 px-1 text-[0.6875rem] leading-4 font-medium opacity-70 sm:inline-block",
} as const;

export function KbdHint({
  children,
  tone = "field",
}: {
  children: ReactNode;
  tone?: keyof typeof KBD_TONE;
}) {
  return (
    <kbd data-slot="kbd-hint" data-tone={tone} className={KBD_TONE[tone]}>
      {children}
    </kbd>
  );
}
