"use client";

import { type ComponentProps, type ReactNode, useRef, useState } from "react";

import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/bases/radix/ui/tooltip";

export function Hint({
  content,
  children,
  side = "top",
  onlyWhenTruncated,
  delayDuration = 250,
  disabled,
}: {
  content: ReactNode;
  children: ReactNode;
  side?: ComponentProps<typeof TooltipContent>["side"];
  onlyWhenTruncated?: boolean;
  delayDuration?: number;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const probe = useRef<HTMLElement | null>(null);
  if (disabled || content === null || content === undefined || content === "")
    return <>{children}</>;
  return (
    <TooltipProvider delayDuration={delayDuration}>
      <Tooltip
        open={open}
        onOpenChange={(next) => {
          if (next && onlyWhenTruncated) {
            const el = probe.current;
            if (
              el &&
              el.scrollWidth <= el.clientWidth + 1 &&
              el.scrollHeight <= el.clientHeight + 1
            )
              return;
          }
          setOpen(next);
        }}
      >
        <TooltipTrigger
          asChild
          ref={(node: HTMLElement | null) => {
            probe.current = node;
          }}
        >
          {children}
        </TooltipTrigger>
        <TooltipContent side={side} className="max-w-xs break-words">
          {content}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function truncateClass(lines: 1 | 2 | 3 = 1): string {
  if (lines === 2) return "line-clamp-2 break-words";
  if (lines === 3) return "line-clamp-3 break-words";
  return "truncate";
}

export function TruncatedText({
  children,
  tip,
  lines = 1,
  className,
  ...props
}: Omit<ComponentProps<"span">, "title"> & {
  tip?: ReactNode;
  lines?: 1 | 2 | 3;
}) {
  return (
    <Hint content={tip ?? children} onlyWhenTruncated>
      <span
        data-slot="truncated-text"
        data-lines={lines}
        className={cn("block min-w-0", truncateClass(lines), className)}
        {...props}
      >
        {children}
      </span>
    </Hint>
  );
}
