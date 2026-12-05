import type { ReactNode } from "react";

import { cn } from "@/registry/bases/radix/lib/utils";

export function AdminEmptyState(props: {
  title: string;
  description?: string;
  actions?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed bg-muted/30 text-center",
        props.compact ? "p-4" : "p-10",
      )}
    >
      <p className="text-sm font-medium">{props.title}</p>
      {props.description ? (
        <p className="max-w-prose text-sm text-muted-foreground">
          {props.description}
        </p>
      ) : null}
      {props.actions ? (
        <div className="mt-3 flex items-center gap-2">{props.actions}</div>
      ) : null}
    </div>
  );
}
