import type { ReactNode } from "react";

import { Loader2Icon } from "lucide-react";

import { cn } from "@/registry/bases/radix/lib/utils";

const SIZE = { sm: "size-5", md: "size-7", lg: "size-10" } as const;

export function PageLoader({
  label = "Loading",
  brand,
  size = "md",
  fullScreen = true,
  className,
}: {
  label?: string;
  brand?: ReactNode;
  size?: keyof typeof SIZE;
  /** min-h-svh (default) or fill the parent. */
  fullScreen?: boolean;
  className?: string;
}) {
  return (
    <output
      aria-live="polite"
      data-slot="page-loader"
      className={cn(
        "flex w-full flex-col items-center justify-center gap-3 text-muted-foreground",
        fullScreen ? "min-h-svh" : "h-full min-h-48",
        className,
      )}
    >
      {brand ? <div className="text-foreground">{brand}</div> : null}
      <Loader2Icon
        aria-hidden
        className={cn(
          SIZE[size],
          "animate-spin motion-reduce:animate-none motion-reduce:opacity-60",
        )}
      />
      <span className="text-sm">{label}</span>
    </output>
  );
}
