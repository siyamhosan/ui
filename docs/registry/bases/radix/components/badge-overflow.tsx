"use client";

import {
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  fitCount,
  moreText,
  splitOverflow,
} from "@/registry/bases/radix/components/badge-overflow-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Badge } from "@/registry/bases/radix/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/bases/radix/ui/popover";

type BadgeOverflowProps<T> = {
  items: readonly T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  /** Plain text for each item, used in the popover heading context. */
  getLabel?: (item: T) => string;
  /** Badges shown before "+K". Defaults to 3. */
  max?: number;
  /** `count` shows `max` badges; `measure` fits as many as the container allows. */
  mode?: "count" | "measure";
  /** Shown when there are no items. */
  emptyLabel?: ReactNode;
  /** Accessible name of the "+K" button. */
  moreLabel?: (hidden: number) => string;
  popoverTitle?: string;
  /** Show a lone hidden item instead of "+1". Defaults to true. */
  collapseSingle?: boolean;
  align?: "start" | "center" | "end";
  "aria-label"?: string;
  className?: string;
};

const GAP = 4;
const FALLBACK_TRIGGER = 36;

function BadgeOverflow<T>({
  items,
  getKey,
  renderItem,
  getLabel,
  max = 3,
  mode = "count",
  emptyLabel = "-",
  moreLabel,
  popoverTitle,
  collapseSingle = true,
  align = "start",
  "aria-label": ariaLabel,
  className,
}: BadgeOverflowProps<T>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLUListElement>(null);
  const [fit, setFit] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (mode !== "measure") return;
    const root = rootRef.current;
    const measurer = measureRef.current;
    if (!root || !measurer) return;
    const run = () => {
      const nodes = Array.from(measurer.children) as HTMLElement[];
      const trigger = nodes.pop();
      setFit(
        fitCount(
          nodes.map((node) => node.offsetWidth),
          GAP,
          root.clientWidth,
          trigger?.offsetWidth ?? FALLBACK_TRIGGER,
        ),
      );
    };
    run();
    const observer = new ResizeObserver(run);
    observer.observe(root);
    return () => observer.disconnect();
  }, [mode, items]);

  const { shown, hidden } = useMemo(
    () =>
      mode === "measure" && fit !== null
        ? { shown: items.slice(0, fit), hidden: items.slice(fit) }
        : splitOverflow(items, max, collapseSingle),
    [mode, fit, items, max, collapseSingle],
  );

  if (items.length === 0)
    return (
      <span
        data-slot="badge-overflow"
        data-empty="true"
        className={cn("text-sm text-muted-foreground", className)}
      >
        {emptyLabel}
      </span>
    );

  const more = moreText(hidden.length);
  const label = moreLabel ? moreLabel(hidden.length) : more.label;

  return (
    <div
      ref={rootRef}
      data-slot="badge-overflow"
      className={cn("relative min-w-0", className)}
    >
      <ul
        aria-label={ariaLabel}
        className="flex min-w-0 list-none flex-nowrap items-center gap-1 overflow-hidden p-0"
      >
        {shown.map((item) => (
          <li key={getKey(item)} className="flex min-w-0 shrink-0">
            {renderItem(item)}
          </li>
        ))}
        {hidden.length > 0 ? (
          <li className="flex shrink-0">
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label={label}
                  data-slot="badge-overflow-trigger"
                  className="rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <Badge
                    variant="outline"
                    className="cursor-pointer tabular-nums hover:bg-accent"
                  >
                    {more.text}
                  </Badge>
                </button>
              </PopoverTrigger>
              <PopoverContent
                align={align}
                collisionPadding={8}
                aria-label={popoverTitle ?? label}
                className="w-auto max-w-[min(20rem,calc(100vw-2rem))] min-w-40 p-2"
              >
                <ul className="flex max-h-60 list-none flex-col items-start gap-1.5 overflow-y-auto p-0">
                  {hidden.map((item) => (
                    <li
                      key={getKey(item)}
                      className="flex max-w-full"
                      title={getLabel?.(item)}
                    >
                      {renderItem(item)}
                    </li>
                  ))}
                </ul>
              </PopoverContent>
            </Popover>
          </li>
        ) : null}
      </ul>
      {mode === "measure" ? (
        <div
          aria-hidden
          inert
          className="pointer-events-none invisible absolute inset-x-0 top-0 h-0 overflow-hidden"
        >
          <ul
            ref={measureRef}
            className="flex w-max list-none flex-nowrap gap-1 p-0"
          >
            {items.map((item) => (
              <li key={getKey(item)} className="flex shrink-0">
                {renderItem(item)}
              </li>
            ))}
            <li className="flex shrink-0">
              <Badge variant="outline">+{items.length}</Badge>
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export { BadgeOverflow };
export type { BadgeOverflowProps };
