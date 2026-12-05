"use client";

import type { ReactNode } from "react";

import Link from "next/link";

import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import {
  EntityAvatar,
  type EntityAvatarSize,
} from "@/registry/bases/radix/components/entity-avatar";
import { Hint, TruncatedText } from "@/registry/bases/radix/components/hint";
import { cn } from "@/registry/bases/radix/lib/utils";

const TEXT = {
  sm: { name: "text-sm", secondary: "text-xs", gap: "gap-2" },
  md: { name: "text-sm", secondary: "text-xs", gap: "gap-3" },
  lg: { name: "text-base", secondary: "text-sm", gap: "gap-3" },
} as const;

const AVATAR_SIZE: Record<keyof typeof TEXT, EntityAvatarSize> = {
  sm: "sm",
  md: "md",
  lg: "xl",
};

export function externalLinkProps(external?: boolean) {
  return external
    ? ({ target: "_blank", rel: "noopener noreferrer" } as const)
    : {};
}

export type EntityIdentityProps = {
  name: string;
  /** Username, role or email: one quiet line under the name. */
  secondary?: ReactNode;
  imageUrl?: string | null;
  /** The image's small copy for the avatar (falls back to `imageUrl`). */
  thumbUrl?: string | null;
  /** Avatar shape: round portrait (default) or square logo. */
  shape?: "circle" | "square";
  size?: keyof typeof TEXT;
  /** inline: avatar beside the text. stacked: centred under the avatar (profile cards). */
  layout?: "inline" | "stacked";
  /** Makes the name a link. */
  href?: string;
  /** Opens `href` in a new tab with rel="noopener noreferrer" (off-site profiles). */
  external?: boolean;
  /** A StatusBadge or chips, shown after the name; never shrinks. */
  status?: ReactNode;
  /** Right-aligned slot (actions, role select). */
  trailing?: ReactNode;
  /** Adds a copy button for this id next to the secondary line. */
  copyId?: string;
  /** Initials colour: stable colour from the name (default) or quiet grey (no real name yet). */
  avatarFallback?: "color" | "muted";
  className?: string;
};

export function EntityIdentity({
  name,
  secondary,
  imageUrl,
  thumbUrl,
  shape = "circle",
  size = "md",
  layout = "inline",
  href,
  external,
  status,
  trailing,
  copyId,
  avatarFallback,
  className,
}: EntityIdentityProps) {
  const t = TEXT[size];
  const stacked = layout === "stacked";
  const nameEl = href ? (
    <Hint content={name} onlyWhenTruncated>
      <Link
        href={href}
        translate="no"
        {...externalLinkProps(external)}
        className="min-w-0 truncate rounded-sm font-medium outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {name}
      </Link>
    </Hint>
  ) : (
    <TruncatedText translate="no" className="font-medium">
      {name}
    </TruncatedText>
  );
  return (
    <div
      data-slot="entity-identity"
      data-shape={shape}
      data-layout={layout}
      data-size={size}
      // No container query here: `container-type: inline-size` gives the box
      // no intrinsic width, so it collapses to nothing in a content-sized
      // parent (table cell, flex row, a `truncate` title).
      className={cn("relative max-w-full min-w-0", className)}
    >
      <div
        className={cn(
          "flex max-w-full min-w-0 items-center",
          t.gap,
          stacked ? "flex-col text-center" : trailing && "flex-wrap",
        )}
      >
        {/* Avatar and text never part. With a trailing slot the pair grows
            from 16rem, so in a narrower parent the trailing slot wraps under
            it (what a container query did, without collapsing the box). */}
        <div
          className={cn(
            "flex max-w-full min-w-0 items-center",
            t.gap,
            stacked
              ? "w-full flex-col"
              : trailing
                ? "flex-[1_1_min(100%,16rem)]"
                : "flex-1",
          )}
        >
          <EntityAvatar
            name={name}
            imageUrl={imageUrl}
            thumbUrl={thumbUrl}
            size={AVATAR_SIZE[size]}
            shape={shape}
            fallback={avatarFallback}
            className="shrink-0"
          />
          <div
            className={cn(
              "flex min-w-0 flex-1 flex-col",
              stacked && "w-full max-w-full items-center",
            )}
          >
            <span
              className={cn(
                "flex max-w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5",
                t.name,
                stacked && "justify-center",
              )}
            >
              {/* Sized to the name, so the status sits right after it and
                moves under it when it no longer fits instead of hiding it. */}
              <span className="flex max-w-full min-w-0">{nameEl}</span>
              {status ? <span className="shrink-0">{status}</span> : null}
            </span>
            {secondary || copyId ? (
              <span
                className={cn(
                  "flex max-w-full min-w-0 items-center gap-1 font-normal text-muted-foreground",
                  stacked && "justify-center",
                  t.secondary,
                )}
              >
                {secondary ? (
                  <span translate="no" className="truncate">
                    {secondary}
                  </span>
                ) : null}
                {copyId ? (
                  <CopyButton value={copyId} label={`Copy ${name} id`} />
                ) : null}
              </span>
            ) : null}
          </div>
        </div>
        {trailing ? <div className="shrink-0">{trailing}</div> : null}
      </div>
    </div>
  );
}
