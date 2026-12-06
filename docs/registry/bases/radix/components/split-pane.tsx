"use client";

import { ArrowLeftIcon } from "lucide-react";
import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";

import { paneToFocus } from "@/registry/bases/radix/components/split-pane-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

const MASTER_WIDTH = {
  sm: "minmax(14rem,20rem)",
  md: "minmax(18rem,24rem)",
  lg: "minmax(20rem,26rem)",
} as const;

export type SplitPaneProps = {
  /** The list pane, with its own scroll area. */
  master: ReactNode;
  /** The pane for the selected item. */
  detail: ReactNode;
  /** Whether an item is selected, which picks the visible pane below md. */
  hasSelection: boolean;
  /** Called by the mobile Back button. */
  onBack(): void;
  backLabel?: string;
  /** Replaces the default message in the detail pane when nothing is selected. */
  empty?: ReactNode;
  /** Accessible name of the list pane. */
  masterLabel: string;
  /** Accessible name of the detail pane. */
  detailLabel: string;
  /** Width of the list column from md up, as a preset or a CSS track size. */
  masterWidth?: keyof typeof MASTER_WIDTH | (string & {});
  /** Tailwind height class; the panes scroll inside it. */
  heightClassName?: string;
  /** Drops the shadow when the pane already sits inside a card. */
  flat?: boolean;
  className?: string;
};

export function SplitPane({
  master,
  detail,
  hasSelection,
  onBack,
  backLabel = "Back to list",
  empty,
  masterLabel,
  detailLabel,
  masterWidth = "sm",
  heightClassName = "h-[32rem]",
  flat = false,
  className,
}: SplitPaneProps) {
  const masterRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLElement>(null);
  const previous = useRef(hasSelection);

  useEffect(() => {
    const narrow = !window.matchMedia("(min-width: 48rem)").matches;
    const target = paneToFocus(previous.current, hasSelection, narrow);
    previous.current = hasSelection;
    if (target) (target === "detail" ? detailRef : masterRef).current?.focus();
  }, [hasSelection]);

  return (
    <div
      data-slot="split-pane"
      data-view={hasSelection ? "detail" : "master"}
      style={
        {
          "--split-master":
            MASTER_WIDTH[masterWidth as keyof typeof MASTER_WIDTH] ??
            masterWidth,
        } as CSSProperties
      }
      className={cn(
        "grid min-w-0 overflow-hidden rounded-xl border border-edge bg-surface md:grid-cols-[var(--split-master)_minmax(0,1fr)]",
        !flat && "shadow-[var(--depth-md)]",
        heightClassName,
        className,
      )}
    >
      <section
        ref={masterRef}
        tabIndex={-1}
        aria-label={masterLabel}
        className={cn(
          "min-h-0 min-w-0 overflow-y-auto border-edge outline-none md:border-r",
          hasSelection && "max-md:hidden",
        )}
      >
        {master}
      </section>
      <section
        ref={detailRef}
        tabIndex={-1}
        aria-label={detailLabel}
        className={cn(
          "flex min-h-0 min-w-0 flex-col outline-none",
          !hasSelection && "max-md:hidden",
        )}
      >
        <div className="border-b border-edge p-2 md:hidden">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeftIcon aria-hidden />
            {backLabel}
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {hasSelection
            ? detail
            : (empty ?? (
                <div className="flex h-full flex-col items-center justify-center gap-1 p-6 text-center">
                  <p className="text-sm font-medium">Nothing selected</p>
                  <p className="text-sm text-muted-foreground">
                    Select an item to see its details.
                  </p>
                </div>
              ))}
        </div>
      </section>
    </div>
  );
}
