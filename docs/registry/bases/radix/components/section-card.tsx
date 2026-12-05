import {
  type ComponentProps,
  type ComponentType,
  type ReactNode,
  useId,
} from "react";

import { cn } from "@/registry/bases/radix/lib/utils";

export type SectionCardTone = "default" | "error";
// Type-level guard: the legacy "danger" tone must not come back.
const _noDangerTone: "danger" extends SectionCardTone ? never : true = true;
void _noDangerTone;

const FLUSH_BODY =
  "min-w-0 overflow-hidden [&_:is([data-slot=row-list],[data-slot=action-row-list],[data-slot=table-card])]:rounded-none [&_:is([data-slot=row-list],[data-slot=action-row-list],[data-slot=table-card])]:border-0 [&_:is([data-slot=row-list],[data-slot=action-row-list],[data-slot=table-card])]:shadow-none [&_[data-slot=cursor-pager]]:px-4 [&_[data-slot=cursor-pager]]:pb-3";

export function SectionCard({
  title,
  icon: Icon,
  titleId,
  description,
  actions,
  footer,
  footerClassName,
  tone = "default",
  bodyClassName,
  flush = false,
  children,
  className,
  ...props
}: Omit<ComponentProps<"section">, "title"> & {
  title: ReactNode;
  /** Leading icon beside the title. */
  icon?: ComponentType<{ className?: string }>;
  /** Heading id, when the caller needs to reference it. Generated otherwise. */
  titleId?: string;
  description?: ReactNode;
  /** Top-right of the header (buttons). */
  actions?: ReactNode;
  footer?: ReactNode;
  footerClassName?: string;
  tone?: SectionCardTone;
  bodyClassName?: string;
  /** Edge-to-edge content: lists inside lose their border, radius and shadow. */
  flush?: boolean;
}) {
  const autoId = useId();
  const headingId = titleId ?? autoId;
  const danger = tone === "error";
  return (
    <section
      data-slot="section-card"
      data-tone={tone}
      aria-labelledby={headingId}
      className={cn(
        "min-w-0 rounded-xl border bg-card text-card-foreground shadow-[var(--depth-md)]",
        danger ? "border-destructive/30" : "border-edge",
        className,
      )}
      {...props}
    >
      <header
        className={cn(
          "flex items-start justify-between gap-3 rounded-t-xl border-b px-4 py-3",
          danger
            ? "border-destructive/30 bg-destructive/5"
            : "border-edge bg-surface-sunken",
        )}
      >
        <div className="min-w-0 flex-1">
          <h2
            id={headingId}
            className={cn(
              "text-sm font-semibold text-pretty",
              danger && "text-destructive",
            )}
          >
            {Icon ? (
              <Icon
                aria-hidden
                className="mr-1.5 inline size-4 align-[-0.15em] text-muted-foreground"
              />
            ) : null}
            {title}
          </h2>
          {description ? (
            <p className="text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 items-center gap-1">{actions}</div>
        ) : null}
      </header>
      <div
        data-flush={flush || undefined}
        className={cn(
          flush && [FLUSH_BODY, !footer && "rounded-b-xl"],
          bodyClassName,
        )}
      >
        {children}
      </div>
      {footer ? (
        <footer
          className={cn(
            "rounded-b-xl border-t border-edge bg-surface-sunken px-4 py-3",
            footerClassName,
          )}
        >
          {footer}
        </footer>
      ) : null}
    </section>
  );
}
