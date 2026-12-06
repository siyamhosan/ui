"use client";

import { MoreHorizontalIcon } from "lucide-react";
import { type ComponentType, Fragment, type ReactNode, useState } from "react";

import { ConfirmDialog } from "@/registry/bases/radix/components/confirm-dialog";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/bases/radix/ui/dropdown-menu";

const isExternalHref = (href: string) =>
  /^(https?:)?\/\//i.test(href) || href.startsWith("mailto:");

export type RowAction = {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  destructive?: boolean;
  /** Why it is unavailable; the action stays visible. */
  disabledReason?: string;
  /** Asks first in a confirm dialog before running `onSelect`. */
  confirm?: {
    title: string;
    description?: ReactNode;
    confirmLabel?: string;
  };
  /** Navigates instead of running `onSelect`; not combinable with `confirm`. */
  href?: string;
  /** May be async. With `confirm`, a throw shows the failure screen. */
  onSelect?(): void | Promise<void>;
};

type MenuEntry = {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  destructive?: boolean;
  href?: string;
  disabledReason?: string;
  onSelect(): void;
};

function Menu({
  label,
  groups,
}: {
  label: string;
  groups: readonly (readonly MenuEntry[])[];
}) {
  const visible = groups.filter((g) => g.length > 0);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={label}>
          <MoreHorizontalIcon aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        {visible.map((group, gi) => (
          <Fragment key={gi}>
            {gi > 0 ? <DropdownMenuSeparator /> : null}
            <DropdownMenuGroup>
              {group.map((a) => {
                const Icon = a.icon;
                const disabled = Boolean(a.disabledReason);
                const body = (
                  <>
                    {Icon ? <Icon aria-hidden /> : null}
                    <span className="grid min-w-0 gap-0.5">
                      <span className="truncate">{a.label}</span>
                      {a.disabledReason ? (
                        <span className="text-xs whitespace-normal text-muted-foreground">
                          {a.disabledReason}
                        </span>
                      ) : null}
                    </span>
                  </>
                );
                const variant = a.destructive ? "destructive" : "default";
                return a.href && !disabled ? (
                  <DropdownMenuItem key={a.id} asChild variant={variant}>
                    <a
                      href={a.href}
                      {...(isExternalHref(a.href)
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                    >
                      {body}
                    </a>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    key={a.id}
                    disabled={disabled}
                    variant={variant}
                    onSelect={a.onSelect}
                    className={cn(disabled && "items-start")}
                  >
                    {body}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function RowActions({
  actions,
  inline = 1,
  label = "Actions",
  className,
}: {
  actions: readonly RowAction[];
  /** How many actions stay visible as buttons. Default 1; below sm all go to the menu. */
  inline?: number;
  /** Accessible name of the overflow menu, e.g. "Actions for alpha.example.com". */
  label?: string;
  className?: string;
}) {
  const [asking, setAsking] = useState<RowAction | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const run = async (a: RowAction) => {
    if (a.href || !a.onSelect) return;
    if (a.confirm) {
      setAsking(a);
      return;
    }
    setBusy(a.id);
    setFailure(null);
    try {
      await a.onSelect();
    } catch (error) {
      setFailure(error instanceof Error ? error.message : "Action failed");
    } finally {
      setBusy(null);
    }
  };

  const shown = actions.slice(0, inline);
  const overflow = actions.slice(inline);
  const toMenu = (list: readonly RowAction[]) => {
    const items: MenuEntry[] = list.map((a) => ({
      id: a.id,
      label: a.label,
      icon: a.icon,
      destructive: a.destructive,
      href: a.href,
      disabledReason:
        a.disabledReason ?? (busy ? "Another action is running" : undefined),
      onSelect: () => void run(a),
    }));
    return [
      items.filter((i) => !i.destructive),
      items.filter((i) => i.destructive),
    ];
  };

  return (
    <div
      data-slot="row-actions"
      className={cn("flex items-center gap-1", className)}
    >
      {shown.map((a) => {
        const Icon = a.icon;
        return (
          <span key={a.id} title={a.disabledReason} className="max-sm:hidden">
            <Button
              variant={a.destructive ? "outline" : "ghost"}
              size="sm"
              asChild={Boolean(a.href) && !a.disabledReason && busy === null}
              disabled={Boolean(a.disabledReason) || busy !== null}
              aria-busy={busy === a.id || undefined}
              className={cn(
                a.destructive && "text-destructive hover:text-destructive",
              )}
              onClick={a.href ? undefined : () => void run(a)}
            >
              {a.href && !a.disabledReason && busy === null ? (
                <a
                  href={a.href}
                  {...(isExternalHref(a.href)
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  {Icon ? <Icon aria-hidden /> : null}
                  {a.label}
                </a>
              ) : (
                <>
                  {Icon ? <Icon aria-hidden /> : null}
                  {a.label}
                </>
              )}
            </Button>
          </span>
        );
      })}
      {actions.length > 0 ? (
        <>
          {/* Narrow screens: everything in the menu. */}
          <span className="sm:hidden">
            <Menu label={label} groups={toMenu(actions)} />
          </span>
          {overflow.length > 0 ? (
            <span className="max-sm:hidden">
              <Menu label={label} groups={toMenu(overflow)} />
            </span>
          ) : null}
        </>
      ) : null}
      <output aria-live="polite" className="sr-only">
        {failure ?? ""}
      </output>
      {/* The sr-only <output> above announces it; do not alert a second time. */}
      {failure ? (
        <span aria-hidden className="text-xs text-destructive">
          {failure}
        </span>
      ) : null}
      {asking?.confirm ? (
        <ConfirmDialog
          open
          onOpenChange={(o) => {
            if (!o) setAsking(null);
          }}
          title={asking.confirm.title}
          description={asking.confirm.description}
          confirmLabel={asking.confirm.confirmLabel ?? asking.label}
          destructive={asking.destructive}
          onConfirm={() => asking.onSelect?.()}
        />
      ) : null}
    </div>
  );
}
