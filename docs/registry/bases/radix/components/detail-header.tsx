"use client";

import type { ReactNode } from "react";

import { ArrowLeftIcon, MoreHorizontalIcon } from "lucide-react";
import Link from "next/link";

import { ActionMenu } from "@/registry/bases/radix/components/action-menu";
import {
  type MenuAction,
  splitDestructive,
} from "@/registry/bases/radix/components/action-menu-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import { Skeleton } from "@/registry/bases/radix/ui/skeleton";

export type DetailHeaderMeta = {
  label: ReactNode;
  icon?: ReactNode;
};

export type DetailHeaderProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Leading visual (EntityAvatar etc.), aligned with the title block. */
  avatar?: ReactNode;
  /** Back link above the title, e.g. { label: "Projects", href: "/projects" }. */
  back?: { label: string; href: string };
  /** Usually a StatusBadge. Sits next to the title and wraps below it when narrow. */
  status?: ReactNode;
  meta?: readonly DetailHeaderMeta[];
  /** The one main button (LoadingButton etc). */
  primaryAction?: ReactNode;
  /** Overflow menu items. Destructive ones are grouped last. */
  actions?: readonly MenuAction[];
  /** Accessible name of the overflow menu button. */
  actionsLabel?: string;
  /** A <Tabs><TabsList/></Tabs> row rendered flush under the header. */
  tabs?: ReactNode;
  loading?: boolean;
  /** Puts the back link, title, status and subtitle on one thin row, for dense working screens. */
  density?: "default" | "compact";
  className?: string;
};

function BackLink({ back }: { back: { label: string; href: string } }) {
  return (
    <Link
      href={back.href}
      className="inline-flex w-fit items-center gap-1 rounded-sm text-sm text-muted-foreground transition-colors duration-[var(--dur-base)] outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <ArrowLeftIcon className="size-3.5" aria-hidden />
      {back.label}
    </Link>
  );
}

function HeaderActions(
  props: Pick<
    DetailHeaderProps,
    "primaryAction" | "actions" | "actionsLabel" | "loading" | "className"
  >,
) {
  const { primaryAction, actions, actionsLabel, loading, className } = props;
  if (!primaryAction && !actions?.length) return null;
  return (
    <div className={cn("flex shrink-0 items-center gap-2", className)}>
      {primaryAction}
      {actions?.length ? (
        <ActionMenu
          groups={splitDestructive(actions)}
          trigger={
            <Button
              variant="outline"
              size="icon"
              aria-label={actionsLabel}
              disabled={loading}
            >
              <MoreHorizontalIcon aria-hidden />
            </Button>
          }
        />
      ) : null}
    </div>
  );
}

function HeaderMeta({ meta }: { meta?: readonly DetailHeaderMeta[] }) {
  if (!meta?.length) return null;
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {meta.map((m, i) => (
        <li
          key={i}
          className="flex min-w-0 items-center gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0"
        >
          {m.icon}
          <span className="truncate">{m.label}</span>
        </li>
      ))}
    </ul>
  );
}

export function DetailHeader({
  title,
  subtitle,
  avatar,
  back,
  status,
  meta,
  primaryAction,
  actions,
  actionsLabel = "More actions",
  tabs,
  loading,
  density = "default",
  className,
}: DetailHeaderProps) {
  if (density === "compact")
    return (
      <header
        data-slot="detail-header"
        data-density="compact"
        aria-busy={loading || undefined}
        className={cn("flex min-w-0 flex-col gap-2", className)}
      >
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          {back ? <BackLink back={back} /> : null}
          {back ? (
            <span aria-hidden className="text-muted-foreground/60">
              /
            </span>
          ) : null}
          {loading ? (
            <Skeleton className="h-6 w-40 max-w-full" />
          ) : (
            <>
              <h1 className="min-w-0 text-lg leading-tight font-semibold tracking-tight break-words">
                {title}
              </h1>
              {status}
              {subtitle ? (
                <p className="min-w-0 truncate text-sm text-muted-foreground">
                  {subtitle}
                </p>
              ) : null}
            </>
          )}
          <HeaderActions
            className="ms-auto"
            primaryAction={primaryAction}
            actions={actions}
            actionsLabel={actionsLabel}
            loading={loading}
          />
        </div>
        {!loading ? <HeaderMeta meta={meta} /> : null}
        {tabs ? (
          <div className="-mb-px border-b border-edge">{tabs}</div>
        ) : null}
      </header>
    );
  return (
    <header
      data-slot="detail-header"
      aria-busy={loading || undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      {back ? <BackLink back={back} /> : null}
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        {avatar && !loading ? (
          <div data-slot="detail-header-avatar" className="shrink-0">
            {avatar}
          </div>
        ) : null}
        <div className="min-w-0 flex-1 basis-64 space-y-1">
          {loading ? (
            <>
              <Skeleton className="h-8 w-56 max-w-full" />
              <Skeleton className="h-4 w-72 max-w-full" />
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h1 className="min-w-0 text-[1.75rem] leading-tight font-bold tracking-tight text-balance break-words">
                  {title}
                </h1>
                {status}
              </div>
              {subtitle ? (
                <p className="text-sm text-pretty text-muted-foreground">
                  {subtitle}
                </p>
              ) : null}
            </>
          )}
        </div>
        <HeaderActions
          primaryAction={primaryAction}
          actions={actions}
          actionsLabel={actionsLabel}
          loading={loading}
        />
      </div>
      {!loading ? <HeaderMeta meta={meta} /> : null}
      {tabs ? <div className="-mb-px border-b border-edge">{tabs}</div> : null}
    </header>
  );
}
