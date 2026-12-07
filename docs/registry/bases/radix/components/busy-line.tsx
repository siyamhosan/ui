import { cn } from "@/registry/bases/radix/lib/utils";

export function BusyLine({
  active,
  className,
}: {
  active: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      data-slot="busy-line"
      data-active={active || undefined}
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 overflow-hidden rounded-full opacity-0 transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out-strong)] motion-reduce:transition-none",
        active && "opacity-100 [transition-delay:150ms]",
        className,
      )}
    >
      <span className="block size-full origin-left animate-in bg-primary animation-duration-700 direction-alternate repeat-infinite fade-in motion-reduce:animate-none" />
    </span>
  );
}
