"use client";

import { ImageOffIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/registry/bases/radix/lib/utils";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

const SIZE = { sm: "size-8", md: "size-12", lg: "size-20" } as const;
const ASPECT = {
  square: "aspect-square",
  video: "aspect-video",
  wide: "aspect-[3/1]",
  /** 3:4, a player photo at card size. */
  portrait: "aspect-[3/4]",
  /** Natural ratio of the image; the box grows to fit (logos of unknown shape). */
  auto: "",
} as const;

export function ExternalImageThumb({
  src,
  alt,
  size = "md",
  aspect = "square",
  fit = "cover",
  fallbackLabel = "Image unavailable",
  shape = "square",
  onClick,
  href,
  error,
  loading,
  className,
}: {
  src?: string | null;
  alt: string;
  size?: keyof typeof SIZE;
  aspect?: keyof typeof ASPECT;
  fit?: "cover" | "contain";
  fallbackLabel?: string;
  /** circle crops to a round avatar. */
  shape?: "square" | "circle";
  /** Makes the thumb a button; ignored when `href` is set. */
  onClick?: () => void;
  /** Makes the thumb a link. */
  href?: string;
  /** Forces the fallback tile; a string is its message (e.g. "Blocked by host"). */
  error?: boolean | string;
  /** Forces the skeleton (the URL is still being resolved). */
  loading?: boolean;
  className?: string;
}) {
  const [state, setState] = useState<"loading" | "loaded" | "broken">(
    src ? "loading" : "broken",
  );
  const imgRef = useRef<HTMLImageElement>(null);
  // A cached or inline image can finish loading before React attaches onLoad.
  useEffect(() => {
    const img = imgRef.current;
    setState(
      !src
        ? "broken"
        : img?.complete && img.naturalWidth
          ? "loaded"
          : "loading",
    );
  }, [src]);
  const shown: "loading" | "loaded" | "broken" = error
    ? "broken"
    : loading
      ? "loading"
      : state;
  const fallback = typeof error === "string" ? error : fallbackLabel;
  const auto = aspect === "auto";
  const box = (
    <span
      data-slot="external-image-thumb"
      data-state={shown}
      data-shape={shape}
      aria-busy={shown === "loading" || undefined}
      className={cn(
        "relative inline-block shrink-0 overflow-hidden border border-edge bg-muted/40",
        shape === "circle" ? "rounded-full" : "rounded-md",
        aspect === "square" ? SIZE[size] : cn("w-24", ASPECT[aspect]),
        auto && shown !== "loaded" && "min-h-12",
        className,
      )}
    >
      {shown === "loading" ? (
        <Skeleton aria-hidden className="absolute inset-0 rounded-none" />
      ) : null}
      {shown === "broken" ? (
        <span
          role="img"
          aria-label={alt ? `${alt} (${fallback})` : fallback}
          className="absolute inset-0 grid place-items-center text-muted-foreground"
        >
          <ImageOffIcon aria-hidden className="size-4" />
        </span>
      ) : null}
      {src && !error && shown !== "broken" ? (
        // Remote hosts are not configured as next/image domains.
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setState("loaded")}
          onError={() => setState("broken")}
          className={cn(
            "size-full transition-opacity duration-[var(--dur-base)]",
            auto && shown === "loaded" ? "relative h-auto" : "absolute inset-0",
            fit === "cover" ? "object-cover" : "object-contain",
            shown === "loaded" ? "opacity-100" : "opacity-0",
          )}
        />
      ) : null}
    </span>
  );
  const focus =
    "rounded-[inherit] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";
  if (href)
    return (
      <Link
        href={href}
        aria-label={alt || undefined}
        className={cn("inline-block", focus)}
      >
        {box}
      </Link>
    );
  if (onClick)
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={alt || undefined}
        className={cn("inline-block cursor-pointer", focus)}
      >
        {box}
      </button>
    );
  return box;
}
