"use client";

import { ArrowRightIcon } from "lucide-react";
import { type MouseEvent, type ReactNode, useEffect, useRef } from "react";

import { Hint } from "@/registry/bases/radix/components/hint";
import { useRangeSelect } from "@/registry/bases/radix/components/use-range-select";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Checkbox } from "@/registry/bases/radix/ui/checkbox";

export type FlowBracketNode = {
  id: string;
  title: ReactNode;
  /** Plain-text title for control labels. */
  label: string;
  subtitle?: ReactNode;
  /** Small facts under the title (format, matches, target). */
  chips?: readonly string[];
  /** Needs attention: a ring in the warning or error tone. */
  tone?: "default" | "warn" | "blocked";
  /** Right side of the node (move buttons). */
  trailing?: ReactNode;
  /** Shown on the connector to the node below, for example "Top 12 move on". */
  linkLabel?: ReactNode;
  /** The connector is dashed: the link does not go to the node right below. */
  linkBroken?: boolean;
};

const TONE = {
  default: "border-edge",
  warn: "border-warning/60",
  blocked: "border-destructive/60",
} as const;

export function FlowBracket({
  label,
  nodes,
  selectedId,
  onSelect,
  checked,
  onCheckedChange,
  disabled,
  className,
}: {
  label: string;
  nodes: readonly FlowBracketNode[];
  selectedId?: string;
  onSelect(id: string): void;
  checked?: ReadonlySet<string>;
  /** The whole new set of ticked ids. */
  onCheckedChange?(next: Set<string>): void;
  disabled?: boolean;
  className?: string;
}) {
  const selectable = checked !== undefined && onCheckedChange !== undefined;
  const range = useRangeSelect({
    orderedIds: nodes.map((n) => n.id),
    selected: checked ?? new Set(),
    onChange: (next) => onCheckedChange?.(next),
  });
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!selectedId) return;
    list.current
      ?.querySelector(`[data-node-id="${CSS.escape(selectedId)}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [selectedId]);
  const open = (id: string, event: MouseEvent) => {
    if (selectable && !disabled && range.clickItem(id, event)) return;
    onSelect(id);
  };
  // Shift-click would otherwise select the card text.
  const noTextSelect = (event: MouseEvent) => {
    if (selectable && event.shiftKey) event.preventDefault();
  };
  return (
    <ol
      ref={list}
      aria-label={label}
      className={cn("flex w-full flex-wrap items-stretch gap-y-3", className)}
    >
      {nodes.map((node, i) => {
        const current = node.id === selectedId;
        const prev = i > 0 ? nodes[i - 1] : undefined;
        return (
          <li key={node.id} className="flex min-w-0 items-stretch">
            {prev ? (
              <div className="flex w-20 shrink-0 flex-col items-center justify-center gap-0.5 px-1">
                {prev.linkLabel ? (
                  <span className="line-clamp-2 text-center text-[10px] leading-tight text-muted-foreground">
                    {prev.linkLabel}
                  </span>
                ) : null}
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex w-full items-center text-muted-foreground",
                    prev.linkBroken && "text-warning",
                  )}
                >
                  <span
                    className={cn(
                      "h-px flex-1",
                      prev.linkBroken
                        ? "border-t border-dashed border-warning"
                        : "bg-edge",
                    )}
                  />
                  <ArrowRightIcon className="-ml-1 size-3.5" />
                </span>
              </div>
            ) : null}
            <div
              data-node-id={node.id}
              data-current={current ? "true" : undefined}
              className={cn(
                "flex w-56 min-w-0 flex-col gap-1.5 rounded-lg border bg-card p-2 shadow-xs transition-[border-color,box-shadow] duration-[var(--dur-base)] motion-reduce:transition-none",
                TONE[node.tone ?? "default"],
                current &&
                  "border-primary shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_18%,transparent)]",
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                {selectable ? (
                  <Checkbox
                    aria-label={`Select ${node.label}`}
                    disabled={disabled}
                    checked={checked.has(node.id)}
                    onClick={range.captureMods}
                    onCheckedChange={(v) => range.toggle(node.id, v === true)}
                  />
                ) : null}
                <button
                  type="button"
                  aria-current={current ? "true" : undefined}
                  onMouseDown={noTextSelect}
                  onClick={(e) => open(node.id, e)}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-medium tabular-nums",
                      current
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface-sunken text-muted-foreground",
                    )}
                  >
                    {i + 1}
                  </span>
                  <Hint content={node.label} onlyWhenTruncated>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                      {node.title}
                    </span>
                  </Hint>
                </button>
                {node.trailing}
              </div>
              {node.subtitle || node.chips?.length ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  onMouseDown={noTextSelect}
                  onClick={(e) => open(node.id, e)}
                  className="flex min-w-0 flex-wrap items-center gap-1 text-left"
                >
                  {node.subtitle ? (
                    <span className="max-w-full truncate text-[11px] text-muted-foreground">
                      {node.subtitle}
                    </span>
                  ) : null}
                  {node.chips?.map((c) => (
                    <span
                      key={c}
                      className="rounded-full bg-surface-sunken px-1.5 py-0.5 text-[11px] leading-none text-muted-foreground"
                    >
                      {c}
                    </span>
                  ))}
                </button>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
