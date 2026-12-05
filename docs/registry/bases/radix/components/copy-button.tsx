"use client";

import { CheckIcon, CopyIcon, XIcon } from "lucide-react";
import * as React from "react";

import {
  IconButton,
  type IconButtonProps,
} from "@/registry/bases/radix/components/icon-button";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/bases/radix/ui/tooltip";

type CopyOptions = {
  /** How long `copied` stays true. */
  resetMs?: number;
};

function legacyCopy(text: string): boolean {
  if (typeof document === "undefined") return false;
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.className = "fixed top-0 left-0 opacity-0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function useCopyToClipboard({ resetMs = 1600 }: CopyOptions = {}) {
  const [status, setStatus] = React.useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const copy = React.useCallback(
    async (text: string) => {
      let ok = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch {
        ok = false;
      }
      if (!ok) ok = legacyCopy(text);
      setStatus(ok ? "copied" : "failed");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setStatus("idle"), resetMs);
      return ok;
    },
    [resetMs],
  );

  const fail = React.useCallback(() => {
    setStatus("failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), resetMs);
  }, [resetMs]);

  return {
    copy,
    fail,
    status,
    copied: status === "copied",
    failed: status === "failed",
  };
}

type CopyButtonProps = Omit<
  React.ComponentProps<"button">,
  "value" | "onClick" | "children"
> &
  Pick<IconButtonProps, "size"> &
  CopyOptions & {
    /** Text to copy. Optional when `getValue` supplies it at click time. */
    value?: string;
    /** Resolve the text on click (a fresh invite link, a signed URL). A rejection shows "Copy failed". */
    getValue?: () => string | Promise<string>;
    /** Accessible name, e.g. "Copy team id". For `text` it is also the visible label. */
    label?: string;
    /** `icon` is a bare morphing icon, `inline` a mono well that copies as a whole, `text` a labelled button. */
    variant?: "icon" | "inline" | "text";
    display?: React.ReactNode;
    /** Icon variant look; matches IconButton so it sits beside other icon buttons. */
    buttonVariant?: IconButtonProps["variant"];
  };

function MorphIcon({
  status,
  large,
}: {
  status: "idle" | "copied" | "failed";
  large?: boolean;
}) {
  const base = cn(
    "absolute inset-0 m-auto transition-[opacity,transform,filter] duration-200 ease-out motion-reduce:transition-none",
    large ? "size-4" : "size-3.5",
  );
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-block shrink-0",
        large ? "size-4" : "size-3.5",
      )}
    >
      <CopyIcon
        className={cn(
          base,
          status === "idle"
            ? "scale-100 opacity-100"
            : "scale-50 rotate-12 opacity-0 blur-[1px]",
        )}
      />
      <CheckIcon
        className={cn(
          base,
          "text-success",
          status === "copied"
            ? "scale-100 opacity-100"
            : "scale-50 -rotate-12 opacity-0 blur-[1px]",
        )}
      />
      <XIcon
        className={cn(
          base,
          "text-destructive",
          status === "failed"
            ? "scale-100 opacity-100"
            : "scale-50 opacity-0 blur-[1px]",
        )}
      />
    </span>
  );
}

function CopyButton({
  value = "",
  getValue,
  label = "Copy",
  variant = "icon",
  buttonVariant = "ghost",
  size = "sm",
  display,
  className,
  resetMs,
  disabled,
  ...props
}: CopyButtonProps) {
  const { copy, status, fail } = useCopyToClipboard({ resetMs });
  const run = () =>
    void (async () => {
      try {
        await copy(getValue ? await getValue() : value);
      } catch {
        fail();
      }
    })();
  const [hover, setHover] = React.useState(false);
  const name =
    status === "copied"
      ? "Copied"
      : status === "failed"
        ? "Copy failed"
        : label;

  const feedback =
    status === "idle" ? name : status === "failed" ? "Failed" : "Copied";

  if (variant === "icon") {
    return (
      <span
        data-slot="copy-button"
        data-variant={variant}
        data-state={status}
        className={cn("relative inline-flex shrink-0 align-middle", className)}
      >
        {/* Same IconButton as reveal / rotate; the confirmation is its tooltip. */}
        <IconButton
          {...props}
          aria-label={name}
          icon={<MorphIcon status={status} large={size !== "xs"} />}
          variant={buttonVariant}
          size={size}
          disabled={disabled}
          tooltip
          tooltipLabel={feedback}
          tooltipOpen={status !== "idle" || hover}
          onTooltipOpenChange={setHover}
          onClick={run}
          data-slot="copy-trigger"
        />
        <output aria-live="polite" className="sr-only">
          {status === "copied"
            ? "Copied to clipboard"
            : status === "failed"
              ? "Copy failed"
              : ""}
        </output>
      </span>
    );
  }

  if (variant === "text") {
    return (
      <span
        data-slot="copy-button"
        data-variant={variant}
        data-state={status}
        className={cn("relative inline-flex shrink-0 align-middle", className)}
      >
        <Button
          type="button"
          variant="outline"
          size={size === "xs" ? "xs" : "sm"}
          disabled={disabled}
          onClick={run}
          data-slot="copy-trigger"
          {...props}
        >
          <MorphIcon status={status} large={size !== "xs"} />
          {status === "copied"
            ? "Copied"
            : status === "failed"
              ? "Copy failed"
              : label}
        </Button>
        <output aria-live="polite" className="sr-only">
          {status === "copied"
            ? "Copied to clipboard"
            : status === "failed"
              ? "Copy failed"
              : ""}
        </output>
      </span>
    );
  }

  return (
    <span
      data-slot="copy-button"
      data-variant={variant}
      data-state={status}
      className={cn(
        "relative inline-flex max-w-full min-w-0 align-middle",
        className,
      )}
    >
      {/* The confirmation is a portalled tooltip: an in-flow or absolutely
          positioned chip is clipped by any overflow-hidden/auto ancestor
          (cards, code blocks, scrolling tables) and can sit under siblings. */}
      <TooltipProvider>
        <Tooltip open={status !== "idle" || hover} onOpenChange={setHover}>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={value ? `${name}: ${value}` : name}
              disabled={disabled}
              onClick={run}
              data-slot="copy-trigger"
              className={cn(
                "group/copy inline-flex min-w-0 items-center gap-1.5 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
                "h-6 rounded-md border border-edge bg-muted/40 px-2 font-mono text-xs text-foreground hover:border-ring/50 hover:bg-muted",
              )}
              {...props}
            >
              <span className="truncate">{display ?? value}</span>
              <MorphIcon status={status} />
            </button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            sideOffset={6}
            data-slot="copy-chip"
            className="z-[100] px-2 py-1 text-[11px] font-medium"
          >
            {feedback}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <output aria-live="polite" className="sr-only">
        {status === "copied"
          ? "Copied to clipboard"
          : status === "failed"
            ? "Copy failed"
            : ""}
      </output>
    </span>
  );
}

export { CopyButton, useCopyToClipboard };
export type { CopyButtonProps, CopyOptions };
