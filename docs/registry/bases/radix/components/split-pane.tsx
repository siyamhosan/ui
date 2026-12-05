"use client";

import { ArrowLeftIcon } from "lucide-react";
import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";

import { EmptyState } from "@/registry/bases/radix/components/empty-state";
import { paneToFocus } from "@/registry/bases/radix/components/split-pane-logic";
import { useFillHeight } from "@/registry/bases/radix/components/use-fill-height";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";

const MASTER_WIDTH = {
  sm: "minmax(14rem,20rem)",
  md: "minmax(18rem,24rem)",
  lg: "minmax(20rem,26rem)",
} as const;

export type SplitPaneProps = {
  /** Left list. Gets its own scroll area. */
  master: ReactNode;
  /** Right content for the selected item; falls back to `empty`. */
  detail: ReactNode;
  /** Something is selected. Below md this decides which pane is visible. */
  hasSelection: boolean;
  /** Called by the mobile Back button; clear the selection here. */
  onBack(): void;
  backLabel?: string;
  /** Shown in the detail pane (md+) when nothing is selected. */
  empty?: ReactNode;
  /** Accessible names for the two regions. */
  masterLabel: string;
  detailLabel: string;
  /** Width of the master column at md+: a preset (`sm`, `md`, `lg`) or a CSS track size. */
  masterWidth?: keyof typeof MASTER_WIDTH | (string & {});
  /** `fixed` (default) uses `heightClassName`; `well` ends at the bottom of the page well from md up. */
  height?: "fixed" | "well";
  /** Smallest height in `well` mode. Default 28 (rem). */
  minHeightRem?: number;
  /** Tailwind height class for `height="fixed"`; panes scroll inside it. Default h-[32rem]. */
  heightClassName?: string;
  /** Drops the surface depth when the pane already sits inside a card. */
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
  height = "fixed",
  minHeightRem = 28,
  heightClassName = "h-[32rem]",
  flat = false,
  className,
}: SplitPaneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const fill = height === "well";
  const filled = useFillHeight(rootRef, {
    enabled: fill,
    minRem: minHeightRem,
  });
  const masterRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLElement>(null);
  const previous = useRef(hasSelection);

  // Move focus to the pane that just became visible (only matters under md,
  // where the other pane is display:none).
  useEffect(() => {
    const narrow = !window.matchMedia("(min-width: 48rem)").matches;
    const target = paneToFocus(previous.current, hasSelection, narrow);
    previous.current = hasSelection;
    if (target) (target === "detail" ? detailRef : masterRef).current?.focus();
  }, [hasSelection]);

  return (
    <div
      ref={rootRef}
      data-slot="split-pane"
      data-view={hasSelection ? "detail" : "master"}
      data-height={height}
      style={
        {
          "--split-master":
            MASTER_WIDTH[masterWidth as keyof typeof MASTER_WIDTH] ??
            masterWidth,
          height: filled,
        } as CSSProperties
      }
      className={cn(
        "grid min-w-0 overflow-hidden rounded-xl border border-edge bg-surface md:grid-cols-[var(--split-master)_minmax(0,1fr)]",
        !flat && "shadow-[var(--depth-md)]",
        // Well: natural height under md (one pane at a time, the page
        // scrolls); at md+ the measured inline height wins over the
        // placeholder height used until the first measure.
        fill ? "max-md:min-h-[24rem] md:h-[32rem]" : heightClassName,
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
                <EmptyState
                  size="sm"
                  title="Nothing selected"
                  description="Select an item to see its details."
                  bordered={false}
                  className="h-full justify-center"
                />
              ))}
        </div>
      </section>
    </div>
  );
}
