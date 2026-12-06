"use client";

import type * as React from "react";

import { useState } from "react";

import {
  avatarHue,
  avatarSource,
  initials,
  splitOverflow,
  stackLabel,
} from "@/registry/bases/radix/components/entity-avatar-logic";
import { useImagePreview } from "@/registry/bases/radix/components/image-preview-context";
import { cn } from "@/registry/bases/radix/lib/utils";
import {
  Avatar,
  AvatarFallback,
  AvatarLazyImage,
} from "@/registry/bases/radix/ui/avatar";

const SIZE = {
  xs: "size-5 text-[0.5625rem]",
  sm: "size-6 text-[0.625rem]",
  md: "size-8 text-xs",
  lg: "size-10 text-sm",
  xl: "size-14 text-lg",
} as const;

export type EntityAvatarSize = keyof typeof SIZE;

export type EntityAvatarProps = {
  /** Used for the initials fallback; the image is decorative next to the name. */
  name: string;
  imageUrl?: string | null;
  /** A small copy of the image shown instead of `imageUrl`; the original loads only if it fails. */
  thumbUrl?: string | null;
  size?: EntityAvatarSize;
  /** Round for people, rounded square for groups and organisations. */
  shape?: "circle" | "square";
  /** Initials fallback: a stable colour from the name (default) or quiet grey. */
  fallback?: "color" | "muted";
  /** Click or Enter opens the image full screen when a viewer is mounted. */
  preview?: boolean;
  className?: string;
};

export function EntityAvatar({
  name,
  imageUrl,
  thumbUrl,
  size = "md",
  shape = "circle",
  fallback = "color",
  preview = true,
  className,
}: EntityAvatarProps) {
  const radius = shape === "square" ? "rounded-md" : "rounded-full";
  const colored = fallback === "color";
  const show = useImagePreview();
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const src = imageUrl?.trim() || null;
  const shown = avatarSource({ src, thumb: thumbUrl ?? null }, failed);
  const avatar = (
    <Avatar
      data-slot="entity-avatar"
      data-shape={shape}
      aria-hidden
      className={cn(SIZE[size], radius, className)}
    >
      <AvatarFallback
        data-fallback={fallback}
        className={cn(
          radius,
          "text-[length:inherit] font-medium",
          colored
            ? "bg-[oklch(var(--avatar-l)_var(--avatar-c)_var(--avatar-h))] font-semibold text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)]"
            : "bg-muted text-muted-foreground",
        )}
        style={
          colored
            ? ({ "--avatar-h": avatarHue(name) } as React.CSSProperties)
            : undefined
        }
      >
        {initials(name)}
      </AvatarFallback>
      {shown ? (
        <AvatarLazyImage
          key={shown}
          src={shown}
          className={radius}
          onError={() => setFailed((old) => new Set(old).add(shown))}
        />
      ) : null}
    </Avatar>
  );
  if (!preview || !show || !src || failed.has(src)) return avatar;
  const open = (e: React.SyntheticEvent<HTMLElement>) => {
    // Avatars sit inside links and clickable rows: only the viewer opens.
    e.preventDefault();
    e.stopPropagation();
    show({ src, name }, e.currentTarget);
  };
  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={`View the image of ${name} larger`}
      data-slot="entity-avatar-preview"
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") open(e);
      }}
      className={cn(
        "inline-flex shrink-0 cursor-zoom-in transition-opacity outline-none hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring",
        radius,
      )}
    >
      {avatar}
    </span>
  );
}

export function AvatarStack({
  items,
  max = 4,
  size = "sm",
  shape = "circle",
  label,
  className,
}: {
  items: readonly {
    id: string;
    name: string;
    imageUrl?: string | null;
    thumbUrl?: string | null;
  }[];
  /** Accessible name; defaults to the shown names and a count of the rest, such as "Ana Costa, Ben Okafor and 2 more". */
  label?: string;
  max?: number;
  size?: EntityAvatarSize;
  shape?: "circle" | "square";
  className?: string;
}) {
  const { shown, hidden } = splitOverflow(items, max);
  if (items.length === 0) return null;
  return (
    <span
      data-slot="avatar-stack"
      role="img"
      aria-label={
        label ??
        stackLabel(
          items.map((i) => i.name),
          max,
        )
      }
      className={cn("inline-flex items-center -space-x-1.5", className)}
    >
      {shown.map((it) => (
        <EntityAvatar
          key={it.id}
          name={it.name}
          imageUrl={it.imageUrl}
          thumbUrl={it.thumbUrl}
          size={size}
          shape={shape}
          preview={false}
          className="ring-2 ring-surface"
        />
      ))}
      {hidden > 0 ? (
        <span
          aria-hidden
          className={cn(
            "inline-flex shrink-0 items-center justify-center bg-muted font-medium text-muted-foreground tabular-nums ring-2 ring-surface",
            SIZE[size],
            shape === "square" ? "rounded-md" : "rounded-full",
          )}
        >
          +{hidden}
        </span>
      ) : null}
    </span>
  );
}
