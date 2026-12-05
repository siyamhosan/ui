"use client";

import type { ComponentProps, ReactNode } from "react";

import { KbdHint } from "@/registry/bases/radix/components/field-shell";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/bases/radix/ui/tooltip";

const SIZE = { xs: "icon-xs", sm: "icon-sm", md: "icon" } as const;

export type IconButtonProps = Omit<
  ComponentProps<typeof Button>,
  "size" | "variant" | "children" | "asChild" | "aria-label"
> & {
  /** Required: an icon-only control has no visible name. Also the tooltip text. */
  "aria-label": string;
  icon: ReactNode;
  variant?: "ghost" | "outline";
  size?: keyof typeof SIZE;
  /** Show the label in a tooltip on hover and keyboard focus. */
  tooltip?: boolean;
  /** Tooltip text when it should differ from the aria-label (e.g. "Copied"). */
  tooltipLabel?: ReactNode;
  /** Controlled tooltip, for feedback that must stay open (copied / failed). */
  tooltipOpen?: boolean;
  onTooltipOpenChange?: (open: boolean) => void;
  tooltipSide?: "top" | "bottom" | "left" | "right";
  /** Shortcut chip after the icon, e.g. "?", also set as `aria-keyshortcuts`; bind the key in the page. */
  kbd?: string;
};

export function IconButton({
  icon,
  variant = "ghost",
  size = "sm",
  tooltip,
  tooltipLabel,
  tooltipOpen,
  onTooltipOpenChange,
  tooltipSide,
  className,
  type = "button",
  kbd,
  ...props
}: IconButtonProps) {
  const button = (
    <Button
      data-slot="icon-button"
      type={type}
      variant={variant}
      size={SIZE[size]}
      className={cn(kbd && "gap-0 sm:w-auto sm:px-2", className)}
      {...props}
      aria-keyshortcuts={kbd ?? props["aria-keyshortcuts"]}
    >
      <span aria-hidden="true" className="contents">
        {icon}
      </span>
      {kbd ? <KbdHint tone="button">{kbd}</KbdHint> : null}
    </Button>
  );
  if (!tooltip) return button;
  return (
    <TooltipProvider>
      <Tooltip open={tooltipOpen} onOpenChange={onTooltipOpenChange}>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent side={tooltipSide}>
          {tooltipLabel ?? props["aria-label"]}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
