import { CopyButton } from "@/registry/bases/radix/components/copy-button";
import { cn } from "@/registry/bases/radix/lib/utils";

export function CodeBlock({
  code,
  label,
  wrap,
  className,
}: {
  code: string;
  /** Short caption / filename shown in the header, also the copy label. */
  label?: string;
  /** Wrap long lines instead of scrolling sideways (prose-like guides, logs). */
  wrap?: boolean;
  className?: string;
}) {
  return (
    <figure
      data-slot="code-block"
      className={cn(
        "min-w-0 overflow-hidden rounded-lg border border-edge bg-muted/40",
        className,
      )}
    >
      <figcaption className="flex items-center justify-between gap-2 border-b border-edge px-3 py-1 text-xs text-muted-foreground">
        <span className="min-w-0 truncate">{label ?? "Code"}</span>
        <CopyButton value={code} label={`Copy ${label ?? "code"}`} />
      </figcaption>
      <pre
        tabIndex={0}
        className={cn(
          "p-3 font-mono text-[13px] leading-5 outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          wrap ? "break-words whitespace-pre-wrap" : "overflow-x-auto",
        )}
      >
        <code>{code}</code>
      </pre>
    </figure>
  );
}
