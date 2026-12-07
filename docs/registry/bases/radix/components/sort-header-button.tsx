import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from "lucide-react";

import { cn } from "@/registry/bases/radix/lib/utils";

// For list headers that are not a real table; tables should use aria-sort instead.
export function SortHeaderButton({
  label,
  active,
  order = "asc",
  onSort,
  className,
}: {
  label: string;
  active: boolean;
  order?: "asc" | "desc";
  onSort: () => void;
  className?: string;
}) {
  const Icon = !active
    ? ChevronsUpDownIcon
    : order === "desc"
      ? ArrowDownIcon
      : ArrowUpIcon;
  return (
    <button
      type="button"
      data-slot="sort-header-button"
      data-active={active || undefined}
      aria-label={
        active
          ? `Sort by ${label}, ${order === "desc" ? "descending" : "ascending"}. Press to reverse`
          : `Sort by ${label}`
      }
      onClick={onSort}
      className={cn(
        "-mx-1 inline-flex min-w-0 items-center gap-1 rounded px-1 uppercase transition-colors duration-[var(--dur-fast)] outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
        active && "text-foreground",
        className,
      )}
    >
      <span className="truncate">{label}</span>
      <Icon
        aria-hidden
        className={cn("size-3 shrink-0", !active && "opacity-50")}
      />
    </button>
  );
}
