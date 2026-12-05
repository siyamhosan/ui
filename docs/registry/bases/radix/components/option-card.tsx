"use client";

import type { ReactNode } from "react";

import { CheckIcon } from "lucide-react";

import { Hint } from "@/registry/bases/radix/components/hint";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Avatar,
  AvatarFallback,
  AvatarLazyImage,
} from "@/registry/bases/radix/ui/avatar";

export type Option = {
  value: string;
  label: string;
  /** The full name when `label` is only part of it; shown in the tooltip and searched. */
  fullName?: string;
  /** The group the option belongs to, shown small above the label in the trigger. */
  context?: string;
  description?: ReactNode;
  /** Leading icon (rendered in a tile). */
  icon?: ReactNode;
  /** Leading avatar/logo image. Falls back to initials when `avatar` is set. */
  image?: string;
  avatar?: boolean;
  /** Quiet trailing text, e.g. "12 teams" or "UTC+1". */
  meta?: ReactNode;
  /** Trailing pill, e.g. "Live" or "New". */
  badge?: ReactNode;
  /** Section heading this option is listed under. */
  group?: string;
  /** Extra search terms. */
  keywords?: string[];
  disabled?: boolean;
};

function initials(label: string) {
  return label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function OptionLead({
  option,
  size = "md",
}: {
  option: Pick<Option, "label" | "icon" | "image" | "avatar">;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "size-5" : "size-9";
  if (option.image || option.avatar) {
    return (
      <Avatar
        data-slot="option-lead"
        className={cn(dim, "shrink-0 rounded-md after:rounded-md")}
      >
        <AvatarFallback
          className={cn(
            "rounded-md bg-muted font-medium text-muted-foreground",
            size === "sm" ? "text-[0.5625rem]" : "text-xs",
          )}
        >
          {initials(option.label)}
        </AvatarFallback>
        {option.image ? (
          <AvatarLazyImage
            key={option.image}
            src={option.image}
            className="rounded-md"
          />
        ) : null}
      </Avatar>
    );
  }
  if (option.icon) {
    return (
      <span
        data-slot="option-lead"
        className={cn(
          dim,
          "grid shrink-0 place-items-center rounded-md border border-edge bg-muted/50 text-muted-foreground transition-colors",
          size === "sm"
            ? "[&_svg:not([class*='size-'])]:size-3"
            : "[&_svg:not([class*='size-'])]:size-4",
        )}
      >
        {option.icon}
      </span>
    );
  }
  return null;
}

export function OptionCardBody({
  option,
  checked,
  multiple,
}: {
  option: Option;
  checked?: boolean;
  multiple?: boolean;
}) {
  return (
    <>
      <OptionLead option={option} />
      <span className="grid min-w-0 flex-1 gap-px">
        <span className="flex items-center gap-2">
          {/* Two lines before an ellipsis: a long name's end often tells rows apart. */}
          <Hint content={option.fullName}>
            <span
              data-slot="option-title"
              className="line-clamp-2 min-w-0 text-sm leading-5 font-medium break-words"
            >
              {option.label}
            </span>
          </Hint>
          {option.badge ? (
            <span
              data-slot="option-badge"
              className="shrink-0 rounded-sm bg-muted px-1.5 text-[0.6875rem] leading-4 font-medium whitespace-nowrap text-foreground/70"
            >
              {option.badge}
            </span>
          ) : null}
        </span>
        {option.description ? (
          <span
            data-slot="option-description"
            className="truncate text-xs leading-4 text-muted-foreground"
          >
            {option.description}
          </span>
        ) : null}
      </span>
      {option.meta ? (
        <span
          data-slot="option-meta"
          className="shrink-0 text-xs text-muted-foreground tabular-nums"
        >
          {option.meta}
        </span>
      ) : null}
      <span
        aria-hidden="true"
        data-slot="option-check"
        data-checked={checked || undefined}
        className={cn(
          "grid size-4.5 shrink-0 place-items-center border border-edge text-transparent transition-[color,background-color,border-color] duration-150 [&_svg]:text-current",
          multiple ? "rounded-sm" : "rounded-full",
          "data-[checked]:border-primary data-[checked]:bg-primary data-[checked]:text-primary-foreground",
        )}
      >
        <CheckIcon
          className={cn(
            "size-3 text-current transition-transform duration-150",
            checked ? "scale-100" : "scale-50",
          )}
        />
      </span>
    </>
  );
}
