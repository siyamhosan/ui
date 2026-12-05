"use client";

import type { ComponentProps } from "react";

import { cn } from "@/registry/bases/radix/lib/utils";

export function Collapse({
  open,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { open: boolean }) {
  return (
    <div
      data-slot="collapse"
      data-state={open ? "open" : "closed"}
      className={cn(
        "grid transition-[grid-template-rows,opacity,visibility] duration-[var(--dur-base)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
        open
          ? "visible grid-rows-[1fr] opacity-100"
          : "invisible grid-rows-[0fr] opacity-0",
        className,
      )}
      {...props}
    >
      <div className="min-h-0 overflow-hidden" inert={!open}>
        {children}
      </div>
    </div>
  );
}
