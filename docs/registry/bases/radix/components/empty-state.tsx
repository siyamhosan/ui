import type { ComponentProps, ComponentType, ReactNode } from "react";

import { FilterXIcon, PlusIcon } from "lucide-react";

import { cn } from "@/registry/bases/radix/lib/utils";
import { TONE_VAR } from "@/registry/bases/radix/ui/badge";
import { Button } from "@/registry/bases/radix/ui/button";

type Heading = "h1" | "h2" | "h3" | "p";
export type EmptyTone = "success" | "warning" | "error" | "info" | "neutral";

export function PrimaryButton({
  icon: Icon = PlusIcon,
  children,
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, "variant"> & {
  icon?: ComponentType<{ className?: string }> | null;
}) {
  return (
    <Button data-slot="primary-button" className={className} {...props}>
      {Icon ? <Icon aria-hidden /> : null}
      {children}
    </Button>
  );
}

function Motif({
  kind,
  icon: Icon,
  small,
  tone,
}: {
  kind: "stack" | "rings";
  icon?: ComponentType<{ className?: string }>;
  small: boolean;
  tone: EmptyTone;
}) {
  const box = small ? "size-20" : "size-28";
  const tile = small ? "size-9 rounded-[10px]" : "size-12 rounded-xl";
  const ghost = small ? "size-9 rounded-[10px]" : "size-12 rounded-xl";
  return (
    <div
      aria-hidden
      data-slot="empty-motif"
      data-kind={kind}
      className={cn(
        "relative grid shrink-0 place-items-center",
        TONE_VAR[tone],
        box,
      )}
    >
      {kind === "rings" ? (
        <svg
          viewBox="0 0 112 112"
          className="absolute inset-0 size-full text-[color:var(--edge)]"
          fill="none"
          stroke="currentColor"
          role="presentation"
        >
          <circle cx="56" cy="56" r="52" />
          <circle cx="56" cy="56" r="40" />
          <circle cx="56" cy="56" r="29" />
        </svg>
      ) : (
        <>
          <span
            className={cn(
              "absolute -translate-x-3.5 -rotate-[9deg] border border-edge bg-surface opacity-60",
              ghost,
            )}
          />
          <span
            className={cn(
              "absolute translate-x-3.5 translate-y-1 rotate-[7deg] border border-edge bg-surface opacity-80",
              ghost,
            )}
          />
        </>
      )}
      <span
        className={cn(
          "relative grid place-items-center border border-edge bg-surface-raised text-foreground shadow-[var(--depth-sm)]",
          tile,
        )}
      >
        {Icon ? <Icon className={small ? "size-4" : "size-5"} /> : null}
        {tone === "neutral" ? null : (
          <span
            data-slot="empty-tone-dot"
            className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-surface bg-[color:var(--tone)]"
          />
        )}
      </span>
    </div>
  );
}

export type EmptyStateProps = {
  title: string;
  description?: ReactNode;
  icon?: ComponentType<{ className?: string }>;
  /** Primary + secondary actions, rendered in a row. Use PrimaryButton for the main one. */
  actions?: ReactNode;
  /** sm = inline/compact (tables, dialogs); md = full page area. */
  size?: "sm" | "md";
  /** Keep the page heading outline intact. Default "p". */
  headingLevel?: Heading;
  /** Set when the state replaces content after a load, so it is announced. */
  live?: boolean;
  /** Hairline-framed panel (default) or bare. */
  bordered?: boolean;
  /** Motif geometry. */
  motif?: "stack" | "rings";
  /** Small accent only (a dot on the icon tile). Default neutral. */
  tone?: EmptyTone;
  className?: string;
};

export function EmptyState({
  title,
  description,
  icon,
  actions,
  size = "sm",
  headingLevel = "p",
  live,
  bordered = true,
  motif = "stack",
  tone = "neutral",
  className,
}: EmptyStateProps) {
  const Title = headingLevel;
  const sm = size === "sm";
  return (
    <div
      data-slot="empty-state"
      data-size={size}
      role={live ? "status" : undefined}
      className={cn(
        "relative flex w-full flex-none flex-col items-center text-center",
        bordered &&
          "overflow-hidden rounded-xl border border-edge bg-surface shadow-[var(--depth-sm)]",
        sm ? "gap-3 p-5 md:p-6" : "gap-5 p-8 md:p-12",
        className,
      )}
    >
      {icon ? <Motif kind={motif} icon={icon} small={sm} tone={tone} /> : null}
      <div className="grid max-w-sm gap-1">
        <Title
          data-slot="empty-title"
          className={cn(
            "m-0 font-semibold tracking-tight text-balance",
            sm ? "text-sm" : "text-lg",
          )}
        >
          {title}
        </Title>
        {description ? (
          <p
            data-slot="empty-description"
            className={cn(
              "text-pretty text-muted-foreground",
              sm ? "text-xs/relaxed" : "text-sm/relaxed",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div
          data-slot="empty-actions"
          className="flex flex-row flex-wrap items-center justify-center gap-2"
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export function NoResultsState({
  onClear,
  clearLabel = "Clear filters",
  activeCount,
  title = "No results found",
  description,
  size = "sm",
  bordered,
  className,
}: {
  onClear: () => void;
  clearLabel?: string;
  activeCount?: number;
  title?: string;
  description?: ReactNode;
  size?: "sm" | "md";
  /** false when it already sits inside a card. */
  bordered?: boolean;
  className?: string;
}) {
  return (
    <EmptyState
      live
      bordered={bordered}
      size={size}
      motif="rings"
      icon={FilterXIcon}
      title={title}
      description={
        description ??
        (activeCount
          ? `${activeCount} filter${activeCount === 1 ? "" : "s"} applied. Try removing some to see more.`
          : "Try changing or clearing your search.")
      }
      actions={
        <PrimaryButton size="sm" icon={FilterXIcon} onClick={onClear}>
          {clearLabel}
        </PrimaryButton>
      }
      className={className}
    />
  );
}
